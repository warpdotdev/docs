#!/usr/bin/env python3
"""Deterministic surface extractor for warpdotdev/oz-agent-worker.

Extracts and diffs user-facing configuration surfaces across git refs:
- CLI flags from Kong struct tags in main.go
- YAML config keys from Go struct tags in internal/config/config.go
- Environment variables from Kong env tags and os.Getenv/os.LookupEnv calls
- Helm chart values from charts/oz-agent-worker/values.yaml

Stdlib-only Python 3.12+. Exits with code 2 if any extractor returns zero items
or if the target repository/ref cannot be read.
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import Any

SURFACE_CATEGORIES = ("cli_flags", "yaml_keys", "env_vars", "helm_values")

_STRUCT_HEADER_RE = re.compile(r"\btype\s+([A-Za-z_]\w*)\s+struct\s*\{")
_CLI_HEADER_RE = re.compile(r"\bvar\s+CLI\s+struct\s*\{")
_FIELD_LINE_RE = re.compile(
    r"^\s*([A-Za-z_]\w*)\s+([^\s`]+)\s+`([^`]*)`(?:\s*//.*)?$"
)
_TAG_PAIR_RE = re.compile(r'([A-Za-z_]\w*):"((?:\\.|[^"\\])*)"')
_ENV_CALL_RE = re.compile(r'\bos\.(?:Getenv|LookupEnv)\(\s*"([^"]+)"\s*\)')
_YAML_KEY_RE = re.compile(r'^([A-Za-z0-9_./-]+|"[^"]+"|\'[^\']+\')\s*:(?:\s*(.*))?$')


class SurfaceExtractionError(RuntimeError):
    """Raised when extraction fails or trips the empty-surface sanity guard."""


def _run_git(repo: Path, args: list[str]) -> str:
    proc = subprocess.run(
        ["git", "-C", str(repo), "--no-pager", *args],
        capture_output=True,
        text=True,
        check=False,
    )
    if proc.returncode != 0:
        raise SurfaceExtractionError(
            f"git {' '.join(args)} failed (exit {proc.returncode}): {proc.stderr.strip()}"
        )
    return proc.stdout


def _camel_to_kebab(name: str) -> str:
    step1 = re.sub(r"([A-Z]+)([A-Z][a-z])", r"\1-\2", name)
    step2 = re.sub(r"([a-z0-9])([A-Z])", r"\1-\2", step1)
    return step2.lower()


def _extract_brace_block(source: str, open_brace_index: int) -> str:
    depth = 0
    in_string = False
    in_raw_string = False
    in_line_comment = False
    in_block_comment = False
    escape = False
    i = open_brace_index
    n = len(source)

    while i < n:
        ch = source[i]
        nxt = source[i + 1] if i + 1 < n else ""

        if in_line_comment:
            if ch == "\n":
                in_line_comment = False
        elif in_block_comment:
            if ch == "*" and nxt == "/":
                in_block_comment = False
                i += 1
        elif in_raw_string:
            if ch == "`":
                in_raw_string = False
        elif in_string:
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == '"':
                in_string = False
        else:
            if ch == "/" and nxt == "/":
                in_line_comment = True
                i += 1
            elif ch == "/" and nxt == "*":
                in_block_comment = True
                i += 1
            elif ch == "`":
                in_raw_string = True
            elif ch == '"':
                in_string = True
            elif ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
                if depth == 0:
                    return source[open_brace_index + 1 : i]
        i += 1

    raise SurfaceExtractionError("Unclosed struct brace block in Go source")


def _parse_struct_tags(raw_tags: str) -> dict[str, str]:
    tags: dict[str, str] = {}
    for match in _TAG_PAIR_RE.finditer(raw_tags):
        key = match.group(1)
        value = match.group(2).replace('\\"', '"').replace("\\\\", "\\")
        tags[key] = value
    return tags


def _strip_go_comments(source: str) -> str:
    out: list[str] = []
    i = 0
    n = len(source)
    in_string = False
    in_raw_string = False
    escape = False

    while i < n:
        ch = source[i]
        nxt = source[i + 1] if i + 1 < n else ""

        if in_raw_string:
            out.append(ch)
            if ch == "`":
                in_raw_string = False
        elif in_string:
            out.append(ch)
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == '"':
                in_string = False
        else:
            if ch == "/" and nxt == "/":
                i += 2
                while i < n and source[i] != "\n":
                    i += 1
                continue
            if ch == "/" and nxt == "*":
                i += 2
                while i + 1 < n and not (source[i] == "*" and source[i + 1] == "/"):
                    i += 1
                i += 2
                continue
            if ch == "`":
                in_raw_string = True
            elif ch == '"':
                in_string = True
            out.append(ch)
        i += 1
    return "".join(out)


def extract_cli_flags(main_go_source: str) -> dict[str, dict[str, Any]]:
    match = _CLI_HEADER_RE.search(main_go_source)
    if not match:
        return {}
    block = _extract_brace_block(main_go_source, match.end() - 1)
    flags: dict[str, dict[str, Any]] = {}

    for line in block.splitlines():
        field_match = _FIELD_LINE_RE.match(line)
        if not field_match:
            continue
        field_name, field_type, raw_tags = field_match.groups()
        tags = _parse_struct_tags(raw_tags)
        flag_name = tags.get("name") or _camel_to_kebab(field_name)
        entry: dict[str, Any] = {
            "field": field_name,
            "type": field_type,
        }
        for key in ("help", "default", "enum", "env", "short"):
            if key in tags:
                entry[key] = tags[key]
        if "hidden" in tags:
            entry["hidden"] = True
        if "required" in tags:
            entry["required"] = True
        flags[f"--{flag_name}"] = entry

    return dict(sorted(flags.items()))


def extract_yaml_keys(config_go_source: str) -> dict[str, dict[str, Any]]:
    structs: dict[str, list[tuple[str, str, dict[str, str]]]] = {}
    for match in _STRUCT_HEADER_RE.finditer(config_go_source):
        struct_name = match.group(1)
        block = _extract_brace_block(config_go_source, match.end() - 1)
        fields: list[tuple[str, str, dict[str, str]]] = []
        for line in block.splitlines():
            field_match = _FIELD_LINE_RE.match(line)
            if not field_match:
                continue
            field_name, field_type, raw_tags = field_match.groups()
            tags = _parse_struct_tags(raw_tags)
            if "yaml" in tags:
                fields.append((field_name, field_type, tags))
        structs[struct_name] = fields

    if "FileConfig" not in structs:
        return {}

    keys: dict[str, dict[str, Any]] = {}

    def walk(struct_name: str, prefix: str, visiting: frozenset[str]) -> None:
        if struct_name in visiting:
            return
        next_visiting = visiting | {struct_name}
        for field_name, field_type, tags in structs.get(struct_name, []):
            yaml_name = tags["yaml"].split(",", 1)[0].strip()
            if not yaml_name or yaml_name == "-":
                continue
            full_key = f"{prefix}.{yaml_name}" if prefix else yaml_name

            is_slice = field_type.startswith("[]")
            base_type = field_type[2:] if is_slice else field_type
            base_type = base_type.lstrip("*")

            nested_fields = structs.get(base_type)
            if nested_fields:
                if is_slice:
                    entry: dict[str, Any] = {"field": field_name, "type": field_type}
                    if "validate" in tags:
                        entry["validate"] = tags["validate"]
                    keys[full_key] = entry
                    walk(base_type, f"{full_key}[]", next_visiting)
                else:
                    walk(base_type, full_key, next_visiting)
            else:
                entry = {"field": field_name, "type": field_type}
                if "validate" in tags:
                    entry["validate"] = tags["validate"]
                keys[full_key] = entry

    walk("FileConfig", "", frozenset())
    return dict(sorted(keys.items()))


def extract_env_vars(
    cli_flags: dict[str, dict[str, Any]], go_files: dict[str, str]
) -> dict[str, dict[str, Any]]:
    sources_by_var: dict[str, set[str]] = {}

    for flag_name, meta in cli_flags.items():
        env_tag = meta.get("env", "")
        for name in env_tag.split(","):
            env_name = name.strip()
            if env_name:
                sources_by_var.setdefault(env_name, set()).add(f"main.go ({flag_name})")

    for rel_path, content in go_files.items():
        stripped = _strip_go_comments(content)
        for match in _ENV_CALL_RE.finditer(stripped):
            env_name = match.group(1).strip()
            if env_name:
                sources_by_var.setdefault(env_name, set()).add(rel_path)

    return {
        name: {"sources": sorted(sources)}
        for name, sources in sorted(sources_by_var.items())
    }


def _strip_yaml_inline_comment(value: str) -> str:
    in_single = False
    in_double = False
    escape = False
    for idx, ch in enumerate(value):
        if in_double:
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == '"':
                in_double = False
        elif in_single:
            if ch == "'":
                in_single = False
        else:
            if ch == '"':
                in_double = True
            elif ch == "'":
                in_single = True
            elif ch == "#" and (idx == 0 or value[idx - 1].isspace()):
                return value[:idx].strip()
    return value.strip()


def extract_helm_values(values_yaml: str) -> dict[str, dict[str, Any]]:
    """Parse Helm values.yaml into dotted key paths and default values."""
    lines = values_yaml.splitlines()
    stack: list[tuple[int, str]] = []
    values: dict[str, dict[str, Any]] = {}
    list_items: dict[str, list[str]] = {}
    parent_keys: set[str] = set()

    i = 0
    n = len(lines)
    while i < n:
        raw = lines[i]
        stripped = raw.strip()
        i += 1
        if not stripped or stripped.startswith("#"):
            continue

        indent = len(raw) - len(raw.lstrip(" "))

        if stripped.startswith("- ") or stripped == "-":
            # Attach sequence items to the enclosing mapping key.
            while stack and stack[-1][0] > indent:
                stack.pop()
            if stack:
                seq_key = ".".join(k for _, k in stack)
                item = _strip_yaml_inline_comment(stripped[1:].strip())
                list_items.setdefault(seq_key, []).append(item)
            continue

        while stack and stack[-1][0] >= indent:
            stack.pop()

        key_match = _YAML_KEY_RE.match(stripped)
        if not key_match:
            continue

        key_token = key_match.group(1)
        if (key_token.startswith('"') and key_token.endswith('"')) or (
            key_token.startswith("'") and key_token.endswith("'")
        ):
            key_token = key_token[1:-1]

        raw_val = (key_match.group(2) or "").strip()
        val = _strip_yaml_inline_comment(raw_val)

        if stack:
            parent_keys.add(".".join(k for _, k in stack))

        stack.append((indent, key_token))
        dotted = ".".join(k for _, k in stack)

        if val in ("|", "|-", "|+", ">", ">-", ">+"):
            block_lines: list[str] = []
            while i < n:
                nxt = lines[i]
                if not nxt.strip():
                    block_lines.append("")
                    i += 1
                    continue
                nxt_indent = len(nxt) - len(nxt.lstrip(" "))
                if nxt_indent <= indent:
                    break
                block_lines.append(nxt.strip())
                i += 1
            values[dotted] = {"default": "\n".join(block_lines).strip()}
            stack.pop()
        elif val:
            values[dotted] = {"default": val}
            stack.pop()

    for seq_key, items in list_items.items():
        if seq_key not in parent_keys:
            values[seq_key] = {"default": items}

    return dict(sorted(values.items()))


def is_doc_relevant_path(rel_path: str) -> bool:
    if rel_path in ("main.go", "README.md"):
        return True
    if rel_path.startswith("docs/") or rel_path.startswith("charts/oz-agent-worker/"):
        return True
    if rel_path.startswith("internal/") and rel_path.endswith(".go") and not rel_path.endswith("_test.go"):
        return True
    return False


def _read_repo_files(repo: Path, ref: str | None) -> tuple[str, str, str, dict[str, str]]:
    if ref is not None:
        all_files = _run_git(repo, ["ls-tree", "-r", "--name-only", ref]).splitlines()
        file_set = set(all_files)

        def read_file(path: str) -> str:
            if path not in file_set:
                raise SurfaceExtractionError(f"Missing required file {path} at ref {ref}")
            return _run_git(repo, ["show", f"{ref}:{path}"])

        go_paths = [
            p
            for p in all_files
            if p == "main.go"
            or (p.startswith("internal/") and p.endswith(".go") and not p.endswith("_test.go"))
        ]
    else:
        if not repo.is_dir():
            raise SurfaceExtractionError(f"Repository path does not exist: {repo}")

        def read_file(path: str) -> str:
            full = repo / path
            if not full.is_file():
                raise SurfaceExtractionError(f"Missing required file {full}")
            return full.read_text(encoding="utf-8")

        go_paths = []
        if (repo / "main.go").is_file():
            go_paths.append("main.go")
        internal_dir = repo / "internal"
        if internal_dir.is_dir():
            for path in sorted(internal_dir.rglob("*.go")):
                if not path.name.endswith("_test.go"):
                    go_paths.append(path.relative_to(repo).as_posix())

    main_go = read_file("main.go")
    config_go = read_file("internal/config/config.go")
    values_yaml = read_file("charts/oz-agent-worker/values.yaml")
    go_files = {p: read_file(p) for p in go_paths}
    return main_go, config_go, values_yaml, go_files


def extract_surfaces(repo: Path, ref: str | None = None) -> dict[str, Any]:
    main_go, config_go, values_yaml, go_files = _read_repo_files(repo, ref)

    cli_flags = extract_cli_flags(main_go)
    yaml_keys = extract_yaml_keys(config_go)
    env_vars = extract_env_vars(cli_flags, go_files)
    helm_values = extract_helm_values(values_yaml)

    inventory = {
        "cli_flags": cli_flags,
        "yaml_keys": yaml_keys,
        "env_vars": env_vars,
        "helm_values": helm_values,
    }

    empty = [cat for cat in SURFACE_CATEGORIES if not inventory[cat]]
    if empty:
        target = f"{repo}@{ref}" if ref else str(repo)
        raise SurfaceExtractionError(
            f"Sanity guard failed for {target}: zero items extracted for {', '.join(empty)}"
        )

    return inventory


def diff_surface_inventories(
    base: dict[str, dict[str, Any]], head: dict[str, dict[str, Any]]
) -> dict[str, dict[str, Any]]:
    diff: dict[str, dict[str, Any]] = {}
    for category in SURFACE_CATEGORIES:
        base_map = base[category]
        head_map = head[category]
        added = {k: head_map[k] for k in sorted(head_map.keys() - base_map.keys())}
        removed = {k: base_map[k] for k in sorted(base_map.keys() - head_map.keys())}
        changed = {
            k: {"before": base_map[k], "after": head_map[k]}
            for k in sorted(base_map.keys() & head_map.keys())
            if base_map[k] != head_map[k]
        }
        diff[category] = {
            "added": added,
            "removed": removed,
            "changed": changed,
        }
    return diff


def _is_ancestor(repo: Path, ancestor_sha: str, descendant_sha: str) -> bool:
    proc = subprocess.run(
        ["git", "-C", str(repo), "--no-pager", "merge-base", "--is-ancestor", ancestor_sha, descendant_sha],
        capture_output=True,
        text=True,
        check=False,
    )
    if proc.returncode == 0:
        return True
    if proc.returncode == 1:
        return False
    raise SurfaceExtractionError(
        f"git merge-base --is-ancestor failed (exit {proc.returncode}): {proc.stderr.strip()}"
    )


def classify_commit_relationship(repo: Path, base_sha: str, head_sha: str) -> str:
    if base_sha == head_sha:
        return "equal"
    if _is_ancestor(repo, base_sha, head_sha):
        return "forward"
    if _is_ancestor(repo, head_sha, base_sha):
        return "stale"
    return "divergent"


def _empty_surface_diff() -> dict[str, dict[str, Any]]:
    return {
        category: {"added": {}, "removed": {}, "changed": {}}
        for category in SURFACE_CATEGORIES
    }


def diff_surfaces(
    repo: Path, base_ref: str, head_ref: str, *, enforce_forward: bool = False
) -> dict[str, Any]:
    base_sha = _run_git(repo, ["rev-parse", base_ref]).strip()
    head_sha = _run_git(repo, ["rev-parse", head_ref]).strip()
    relationship = classify_commit_relationship(repo, base_sha, head_sha)

    if enforce_forward:
        if relationship in ("equal", "stale"):
            return {
                "base": base_sha,
                "head": head_sha,
                "relationship": relationship,
                "status": "noop_stale",
                "has_changes": False,
                "surfaces": _empty_surface_diff(),
                "changed_doc_relevant_files": [],
            }
        if relationship == "divergent":
            raise SurfaceExtractionError(
                f"Refusing automated sync across divergent histories: base {base_sha} and head {head_sha} share no ancestor-descendant relationship."
            )

    base_inventory = extract_surfaces(repo, base_sha)
    head_inventory = extract_surfaces(repo, head_sha)
    surface_diff = diff_surface_inventories(base_inventory, head_inventory)

    changed_files = [
        line.strip()
        for line in _run_git(repo, ["diff", "--name-only", base_sha, head_sha]).splitlines()
        if line.strip()
    ]
    doc_relevant = sorted(p for p in changed_files if is_doc_relevant_path(p))

    has_surface_diff = any(
        bool(surface_diff[cat]["added"] or surface_diff[cat]["removed"] or surface_diff[cat]["changed"])
        for cat in SURFACE_CATEGORIES
    )

    return {
        "base": base_sha,
        "head": head_sha,
        "relationship": relationship,
        "status": "ok",
        "has_changes": has_surface_diff or bool(doc_relevant),
        "surfaces": surface_diff,
        "changed_doc_relevant_files": doc_relevant,
    }


def _write_output(payload: dict[str, Any], output_path: str | None) -> None:
    rendered = json.dumps(payload, indent=2, sort_keys=True) + "\n"
    if output_path:
        Path(output_path).write_text(rendered, encoding="utf-8")
    else:
        sys.stdout.write(rendered)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Extract and diff user-facing configuration surfaces from oz-agent-worker."
    )
    subparsers = parser.add_subparsers(dest="command", required=True)

    extract_parser = subparsers.add_parser("extract", help="Extract surfaces from a repo/ref.")
    extract_parser.add_argument("--repo", required=True, help="Path to oz-agent-worker checkout.")
    extract_parser.add_argument("--ref", default=None, help="Git ref to inspect (defaults to working tree).")
    extract_parser.add_argument("--output", default=None, help="Optional JSON output file path.")

    diff_parser = subparsers.add_parser("diff", help="Diff surfaces between two git refs.")
    diff_parser.add_argument("--repo", required=True, help="Path to oz-agent-worker checkout.")
    diff_parser.add_argument("--base", required=True, help="Base git ref.")
    diff_parser.add_argument("--head", required=True, help="Head git ref.")
    diff_parser.add_argument(
        "--enforce-forward",
        action="store_true",
        help="No-op when head is equal to or an ancestor of base; fail with exit 2 on divergent histories.",
    )
    diff_parser.add_argument("--output", default=None, help="Optional JSON output file path.")

    args = parser.parse_args(argv)

    try:
        repo = Path(args.repo)
        if args.command == "extract":
            result = extract_surfaces(repo, args.ref)
        else:
            result = diff_surfaces(
                repo, args.base, args.head, enforce_forward=args.enforce_forward
            )
        _write_output(result, args.output)
        return 0
    except SurfaceExtractionError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
