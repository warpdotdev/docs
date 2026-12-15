#!/usr/bin/env python3
"""Unit and regression tests for extract_worker_surfaces.py.

Run with:
  python3 .agents/skills/sync_worker_docs/scripts/test_extract_worker_surfaces.py

Optional environment variable OZ_AGENT_WORKER_REPO (or a sibling/tmp checkout)
enables real regression tests against oz-agent-worker#194 and #190; those tests
skip cleanly when no local oz-agent-worker checkout is available.
"""

from __future__ import annotations

import importlib.util
import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

_HERE = Path(__file__).resolve().parent
_SCRIPT = _HERE / "extract_worker_surfaces.py"
_DOCS_ROOT = _HERE.parents[3]

_spec = importlib.util.spec_from_file_location("extract_worker_surfaces", _SCRIPT)
extractor = importlib.util.module_from_spec(_spec)
assert _spec.loader is not None
_spec.loader.exec_module(extractor)


def _find_worker_repo() -> Path | None:
    candidates = []
    env_path = os.environ.get("OZ_AGENT_WORKER_REPO")
    if env_path:
        candidates.append(Path(env_path))
    candidates.extend(
        [
            _DOCS_ROOT.parent / "oz-agent-worker",
            Path("/tmp/oz-agent-worker"),
        ]
    )
    for path in candidates:
        if (path / ".git").exists() and (path / "main.go").is_file():
            return path
    return None


WORKER_REPO = _find_worker_repo()

SAMPLE_MAIN_GO = """package main

var CLI struct {
	ConfigFile      string   `help:"Path to YAML config file" type:"path"`
	Backend         string   `help:"Backend type" enum:"docker,direct,kubernetes,command," default:""`
	KubernetesQPS   float32  `help:"Kubernetes API requests per second"`
	APIKey          string   `help:"API key" env:"WARP_API_KEY" required:""`
	WebSocketURL    string   `default:"wss://oz.warp.dev/ws" hidden:""`
	Volumes         []string `help:"Volume mounts" short:"v"`
	CollectTaskLogs *bool    `help:"Collect logs" env:"OZ_COLLECT_TASK_LOGS"`
}
"""

SAMPLE_CONFIG_GO = """package config

type FileConfig struct {
	WorkerID string        `yaml:"worker_id"`
	Backend  BackendConfig `yaml:"backend"`
}

type BackendConfig struct {
	Docker     *DockerConfig     `yaml:"docker"`
	Kubernetes *KubernetesConfig `yaml:"kubernetes"`
}

type DockerConfig struct {
	ImagePullPolicy string     `yaml:"image_pull_policy" validate:"omitempty,oneof=Always Never IfNotPresent"`
	Environment     []EnvEntry `yaml:"environment" validate:"dive"`
}

type KubernetesConfig struct {
	ClientConfig KubernetesClientConfig      `yaml:"clientConfig"`
	TaskVolume   *KubernetesTaskVolumeConfig `yaml:"task_volume"`
	PodTemplate  *RawYAMLNode                `yaml:"pod_template"`
}

type KubernetesClientConfig struct {
	QPS   float32 `yaml:"QPS" validate:"min=0"`
	Burst int     `yaml:"burst" validate:"min=0"`
}

type KubernetesTaskVolumeConfig struct {
	BaseSize string   `yaml:"base_size" validate:"required"`
	Paths    []string `yaml:"paths" validate:"dive,required"`
}

type RawYAMLNode struct {
	Node any
}

type EnvEntry struct {
	Name  string  `yaml:"name" validate:"required,no_whitespace"`
	Value *string `yaml:"value"`
}
"""

SAMPLE_VALUES_YAML = """image:
  repository: warpdotdev/oz-agent-worker
  tag: "" # pinned per release
worker:
  cleanup: true
  securityContext:
    capabilities:
      drop:
        - ALL
kubernetesBackend:
  clientConfig:
    QPS: 5
    burst: 10
  taskVolume:
    baseSize: ""
    paths: []
metrics:
  enabled: false
  service:
    annotations:
      prometheus.io/port: "9464"
"""


class TestSurfaceExtractors(unittest.TestCase):
    def test_extract_cli_flags(self) -> None:
        flags = extractor.extract_cli_flags(SAMPLE_MAIN_GO)
        self.assertIn("--config-file", flags)
        self.assertIn("--kubernetes-qps", flags)
        self.assertEqual(flags["--api-key"]["env"], "WARP_API_KEY")
        self.assertTrue(flags["--api-key"]["required"])
        self.assertTrue(flags["--web-socket-url"]["hidden"])
        self.assertEqual(flags["--backend"]["enum"], "docker,direct,kubernetes,command,")
        self.assertEqual(flags["--volumes"]["short"], "v")
        self.assertEqual(flags["--collect-task-logs"]["env"], "OZ_COLLECT_TASK_LOGS")

    def test_extract_yaml_keys_nested(self) -> None:
        keys = extractor.extract_yaml_keys(SAMPLE_CONFIG_GO)
        self.assertIn("worker_id", keys)
        self.assertEqual(keys["backend.kubernetes.clientConfig.QPS"]["validate"], "min=0")
        self.assertEqual(keys["backend.kubernetes.clientConfig.burst"]["type"], "int")
        self.assertEqual(keys["backend.kubernetes.task_volume.paths"]["type"], "[]string")
        self.assertIn("backend.kubernetes.pod_template", keys)
        self.assertIn("backend.docker.environment", keys)
        self.assertEqual(
            keys["backend.docker.environment[].name"]["validate"],
            "required,no_whitespace",
        )

    def test_extract_env_vars_ignores_comments(self) -> None:
        flags = extractor.extract_cli_flags(SAMPLE_MAIN_GO)
        go_files = {
            "internal/metrics/metrics.go": (
                '// os.Getenv("IGNORED_COMMENT_VAR")\n'
                '/* os.LookupEnv("IGNORED_BLOCK_VAR") */\n'
                'if os.Getenv("OTEL_METRICS_EXPORTER") != "none" {}\n'
                'if _, ok := os.LookupEnv("OTEL_TRACES_EXPORTER"); ok {}\n'
            )
        }
        env_vars = extractor.extract_env_vars(flags, go_files)
        self.assertIn("WARP_API_KEY", env_vars)
        self.assertIn("OZ_COLLECT_TASK_LOGS", env_vars)
        self.assertIn("OTEL_METRICS_EXPORTER", env_vars)
        self.assertIn("OTEL_TRACES_EXPORTER", env_vars)
        self.assertNotIn("IGNORED_COMMENT_VAR", env_vars)
        self.assertNotIn("IGNORED_BLOCK_VAR", env_vars)

    def test_extract_helm_values(self) -> None:
        values = extractor.extract_helm_values(SAMPLE_VALUES_YAML)
        self.assertEqual(values["image.repository"]["default"], "warpdotdev/oz-agent-worker")
        self.assertEqual(values["image.tag"]["default"], '""')
        self.assertEqual(values["worker.securityContext.capabilities.drop"]["default"], ["ALL"])
        self.assertEqual(values["kubernetesBackend.clientConfig.QPS"]["default"], "5")
        self.assertEqual(values["kubernetesBackend.taskVolume.paths"]["default"], "[]")
        self.assertEqual(values["metrics.service.annotations.prometheus.io/port"]["default"], '"9464"')

    def test_diff_and_sanity_guard_exit_code_2(self) -> None:
        base = {
            "cli_flags": {"--a": {"type": "string"}},
            "yaml_keys": {"worker_id": {"type": "string"}},
            "env_vars": {"WARP_API_KEY": {"sources": ["main.go"]}},
            "helm_values": {"worker.cleanup": {"default": "true"}},
        }
        head = {
            "cli_flags": {"--a": {"type": "int"}, "--b": {"type": "bool"}},
            "yaml_keys": {},
            "env_vars": {"WARP_API_KEY": {"sources": ["main.go"]}},
            "helm_values": {"worker.cleanup": {"default": "true"}},
        }
        diff = extractor.diff_surface_inventories(base, head)
        self.assertIn("--b", diff["cli_flags"]["added"])
        self.assertIn("--a", diff["cli_flags"]["changed"])
        self.assertIn("worker_id", diff["yaml_keys"]["removed"])

        with tempfile.TemporaryDirectory() as tmpdir:
            repo = Path(tmpdir)
            (repo / "main.go").write_text("package main\n", encoding="utf-8")
            (repo / "internal" / "config").mkdir(parents=True)
            (repo / "internal" / "config" / "config.go").write_text(
                "package config\n", encoding="utf-8"
            )
            (repo / "charts" / "oz-agent-worker").mkdir(parents=True)
            (repo / "charts" / "oz-agent-worker" / "values.yaml").write_text(
                "worker:\n  cleanup: true\n", encoding="utf-8"
            )
            proc = subprocess.run(
                [sys.executable, str(_SCRIPT), "extract", "--repo", str(repo)],
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertEqual(proc.returncode, 2, f"expected exit code 2, stderr={proc.stderr}")
            self.assertIn("Sanity guard failed", proc.stderr)


@unittest.skipUnless(WORKER_REPO is not None, "local oz-agent-worker checkout not found")
class TestWorkerRepoRegression(unittest.TestCase):
    def _run_diff(self, base_ref: str, head_ref: str) -> dict:
        proc = subprocess.run(
            [
                sys.executable,
                str(_SCRIPT),
                "diff",
                "--repo",
                str(WORKER_REPO),
                "--base",
                base_ref,
                "--head",
                head_ref,
            ],
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(proc.returncode, 0, f"diff failed: {proc.stderr}")
        return json.loads(proc.stdout)

    def test_pr_194_detects_kubernetes_rate_limit_surfaces(self) -> None:
        sha = "8ec9a77fddf59eba069af0f0e91e4c76f63685f2"
        report = self._run_diff(f"{sha}~1", sha)
        self.assertTrue(report["has_changes"])
        self.assertIn("--kubernetes-qps", report["surfaces"]["cli_flags"]["added"])
        self.assertIn("--kubernetes-burst", report["surfaces"]["cli_flags"]["added"])
        self.assertIn(
            "backend.kubernetes.clientConfig.QPS",
            report["surfaces"]["yaml_keys"]["added"],
        )
        self.assertIn(
            "backend.kubernetes.clientConfig.burst",
            report["surfaces"]["yaml_keys"]["added"],
        )
        self.assertIn(
            "kubernetesBackend.clientConfig.QPS",
            report["surfaces"]["helm_values"]["added"],
        )
        self.assertIn(
            "kubernetesBackend.clientConfig.burst",
            report["surfaces"]["helm_values"]["added"],
        )
        self.assertIn("main.go", report["changed_doc_relevant_files"])
        self.assertIn("internal/config/config.go", report["changed_doc_relevant_files"])
        self.assertIn("charts/oz-agent-worker/values.yaml", report["changed_doc_relevant_files"])

    def test_pr_190_detects_task_volume_surfaces(self) -> None:
        sha = "315546a12479b184c048135593d518dc785f1826"
        report = self._run_diff(f"{sha}~1", sha)
        self.assertTrue(report["has_changes"])
        self.assertIn(
            "backend.kubernetes.task_volume.paths",
            report["surfaces"]["yaml_keys"]["added"],
        )
        self.assertIn(
            "backend.kubernetes.task_volume.base_size",
            report["surfaces"]["yaml_keys"]["added"],
        )
        self.assertIn(
            "kubernetesBackend.taskVolume.paths",
            report["surfaces"]["helm_values"]["added"],
        )
        self.assertIn("README.md", report["changed_doc_relevant_files"])


class TestSyncWorkflowInvariants(unittest.TestCase):
    _WORKFLOW_PATH = _DOCS_ROOT / ".github" / "workflows" / "sync-oz-agent-worker-docs.yml"

    def _extract_step_script(self, step_name: str) -> str:
        lines = self._WORKFLOW_PATH.read_text(encoding="utf-8").splitlines()
        in_step = False
        in_run = False
        run_indent = 0
        body: list[str] = []
        for line in lines:
            if f"- name: {step_name}" in line:
                in_step = True
                continue
            if in_step and not in_run:
                if line.strip() == "run: |":
                    in_run = True
                    run_indent = len(line) - len(line.lstrip(" ")) + 2
                continue
            if in_run:
                if line.strip() and (len(line) - len(line.lstrip(" "))) < run_indent:
                    break
                body.append(line[run_indent:] if len(line) >= run_indent else "")
        self.assertTrue(body, f"Step {step_name!r} run block not found")
        return "\n".join(body) + "\n"

    def test_automated_dispatch_does_not_override_checkpoint_and_manual_preserves_override(self) -> None:
        script = self._extract_step_script("Normalize trigger inputs")
        with tempfile.TemporaryDirectory() as tmpdir:
            out_dispatch = Path(tmpdir) / "dispatch.out"
            env = {
                **os.environ,
                "GITHUB_OUTPUT": str(out_dispatch),
                "EVENT_NAME": "repository_dispatch",
                "DISPATCH_SOURCE_REF": "v2026-12-10-00-00-00",
                "DISPATCH_SOURCE_COMMIT": "ccc3333",
                "DISPATCH_BASE_COMMIT": "bbb2222",
                "DISPATCH_PR_AUTHORS": "alice",
                "DISPATCH_CREATE_DRAFT_PR": "true",
            }
            proc = subprocess.run(["bash", "-euo", "pipefail", "-c", script], env=env, capture_output=True, text=True, check=False)
            self.assertEqual(proc.returncode, 0, proc.stderr)
            parsed = dict(
                line.split("=", 1)
                for line in out_dispatch.read_text(encoding="utf-8").splitlines()
                if "=" in line and not line.startswith(" ")
            )
            self.assertEqual(parsed["base_ref_override"], "")
            self.assertEqual(parsed["dispatch_base_commit"], "bbb2222")
            self.assertEqual(parsed["source_commit"], "ccc3333")

            out_manual = Path(tmpdir) / "manual.out"
            env_manual = {
                **os.environ,
                "GITHUB_OUTPUT": str(out_manual),
                "EVENT_NAME": "workflow_dispatch",
                "WORKFLOW_SOURCE_REF": "v2026-12-10-00-00-00",
                "WORKFLOW_BASE_REF": "aaa1111",
                "WORKFLOW_CREATE_DRAFT_PR": "true",
            }
            proc = subprocess.run(["bash", "-euo", "pipefail", "-c", script], env=env_manual, capture_output=True, text=True, check=False)
            self.assertEqual(proc.returncode, 0, proc.stderr)
            parsed_manual = dict(
                line.split("=", 1)
                for line in out_manual.read_text(encoding="utf-8").splitlines()
                if "=" in line and not line.startswith(" ")
            )
            self.assertEqual(parsed_manual["base_ref_override"], "aaa1111")
            self.assertEqual(parsed_manual["dispatch_base_commit"], "")

    def test_two_consecutive_syncs_on_standing_branch_preserve_checkpoint_without_conflict(self) -> None:
        with tempfile.TemporaryDirectory() as tmpdir:
            tmp = Path(tmpdir)
            remote = tmp / "origin.git"
            subprocess.run(["git", "init", "--bare", str(remote)], check=True, capture_output=True)

            def git(cwd: Path, *args: str) -> str:
                proc = subprocess.run(
                    ["git", "-C", str(cwd), "--no-pager", *args],
                    check=True,
                    capture_output=True,
                    text=True,
                )
                return proc.stdout.strip()

            seed = tmp / "seed"
            subprocess.run(["git", "clone", str(remote), str(seed)], check=True, capture_output=True)
            git(seed, "config", "user.name", "Test")
            git(seed, "config", "user.email", "test@example.com")
            git(seed, "checkout", "-b", "main")
            ckpt = seed / ".agents" / "skills" / "sync_worker_docs" / "references" / "last_synced_commit.json"
            ckpt.parent.mkdir(parents=True)
            ckpt.write_text(json.dumps({"commit": "aaa1111"}) + "\n", encoding="utf-8")
            doc = seed / "src" / "content" / "docs" / "factories" / "self-hosting" / "reference.mdx"
            doc.parent.mkdir(parents=True)
            doc.write_text("# Reference\n\nInitial\n", encoding="utf-8")
            git(seed, "add", ".")
            git(seed, "commit", "-m", "initial")
            git(seed, "push", "-u", "origin", "main")
            subprocess.run(["git", "--git-dir", str(remote), "symbolic-ref", "HEAD", "refs/heads/main"], check=True)

            # Sync 1: open standing branch PR updating checkpoint aaa1111 -> bbb2222
            run1 = tmp / "run1"
            subprocess.run(["git", "clone", str(remote), str(run1)], check=True, capture_output=True)
            git(run1, "config", "user.name", "Test")
            git(run1, "config", "user.email", "test@example.com")
            git(run1, "fetch", "origin", "main")
            git(run1, "checkout", "-B", "automation/sync-oz-agent-worker-docs", "origin/main")
            (run1 / ".agents/skills/sync_worker_docs/references/last_synced_commit.json").write_text(
                json.dumps({"commit": "bbb2222"}) + "\n", encoding="utf-8"
            )
            (run1 / "src/content/docs/factories/self-hosting/reference.mdx").write_text(
                "# Reference\n\nInitial\nSync 1\n", encoding="utf-8"
            )
            git(run1, "add", ".")
            git(run1, "commit", "-m", "sync 1")
            git(run1, "push", "-u", "origin", "automation/sync-oz-agent-worker-docs")

            # Sync 2 starts from fresh main checkout while Sync 1 PR is still open.
            # Following SKILL.md step 1, it checks out the standing branch BEFORE reading checkpoint or editing.
            run2 = tmp / "run2"
            subprocess.run(["git", "clone", str(remote), str(run2)], check=True, capture_output=True)
            git(run2, "config", "user.name", "Test")
            git(run2, "config", "user.email", "test@example.com")
            git(run2, "fetch", "origin", "main", "automation/sync-oz-agent-worker-docs")
            git(run2, "checkout", "-B", "automation/sync-oz-agent-worker-docs", "origin/automation/sync-oz-agent-worker-docs")
            git(run2, "merge", "--no-edit", "origin/main")

            ckpt_run2 = json.loads(
                (run2 / ".agents/skills/sync_worker_docs/references/last_synced_commit.json").read_text(encoding="utf-8")
            )
            self.assertEqual(ckpt_run2["commit"], "bbb2222")
            (run2 / ".agents/skills/sync_worker_docs/references/last_synced_commit.json").write_text(
                json.dumps({"commit": "ccc3333"}) + "\n", encoding="utf-8"
            )
            (run2 / "src/content/docs/factories/self-hosting/reference.mdx").write_text(
                "# Reference\n\nInitial\nSync 1\nSync 2\n", encoding="utf-8"
            )
            git(run2, "add", ".")
            git(run2, "commit", "-m", "sync 2")
            git(run2, "push", "origin", "automation/sync-oz-agent-worker-docs")

            final_doc = git(run2, "show", "origin/automation/sync-oz-agent-worker-docs:src/content/docs/factories/self-hosting/reference.mdx")
            self.assertIn("Sync 1", final_doc)
            self.assertIn("Sync 2", final_doc)

    def test_reviewer_assignment_is_strictly_add_once(self) -> None:
        script = self._extract_step_script("Assign single worker PR author as reviewer")

        def run_scenario(
            pr_authors: str,
            review_requests: str,
            prior_reviews: str,
            prior_events: str,
            *,
            fail_reviews: bool = False,
            fail_timeline: bool = False,
        ) -> tuple[list[str], str]:
            with tempfile.TemporaryDirectory() as tmpdir:
                tmp = Path(tmpdir)
                log_file = tmp / "gh_edits.log"
                fake_gh = tmp / "gh"
                fake_gh.write_text(
                    "#!/usr/bin/env bash\n"
                    "set -euo pipefail\n"
                    'if [[ "$1" == "pr" && "$2" == "list" ]]; then echo "123"; exit 0; fi\n'
                    'if [[ "$1" == "pr" && "$2" == "view" ]]; then echo "${MOCK_REQUESTED:-}"; exit 0; fi\n'
                    'if [[ "$1" == "api" && "$2" == *"/reviews" ]]; then\n'
                    '  if [[ "${MOCK_FAIL_REVIEWS:-}" == "1" ]]; then echo "API error" >&2; exit 1; fi\n'
                    '  echo "${MOCK_REVIEWS:-}"; exit 0\n'
                    'fi\n'
                    'if [[ "$1" == "api" && "$2" == *"/timeline" ]]; then\n'
                    '  if [[ "${MOCK_FAIL_TIMELINE:-}" == "1" ]]; then echo "API error" >&2; exit 1; fi\n'
                    '  echo "${MOCK_EVENTS:-}"; exit 0\n'
                    'fi\n'
                    'if [[ "$1" == "pr" && "$2" == "edit" ]]; then echo "$*" >> "${MOCK_LOG}"; exit 0; fi\n'
                    'exit 0\n',
                    encoding="utf-8",
                )
                fake_gh.chmod(0o755)
                env = {
                    **os.environ,
                    "PATH": f"{tmp}:{os.environ['PATH']}",
                    "GH_TOKEN": "dummy",
                    "PR_AUTHORS": pr_authors,
                    "MOCK_REQUESTED": review_requests,
                    "MOCK_REVIEWS": prior_reviews,
                    "MOCK_EVENTS": prior_events,
                    "MOCK_FAIL_REVIEWS": "1" if fail_reviews else "",
                    "MOCK_FAIL_TIMELINE": "1" if fail_timeline else "",
                    "MOCK_LOG": str(log_file),
                }
                proc = subprocess.run(["bash", "-euo", "pipefail", "-c", script], env=env, capture_output=True, text=True, check=False)
                self.assertEqual(proc.returncode, 0, proc.stderr)
                edits = log_file.read_text(encoding="utf-8").splitlines() if log_file.exists() else []
                return edits, proc.stdout

        # Fresh PR: assigns single human author
        edits, _ = run_scenario("alice", "", "", "")
        self.assertEqual(len(edits), 1)
        self.assertIn("--add-reviewer alice", edits[0])

        # Completed review by alice (reviewRequests now empty): does NOT re-request alice
        self.assertEqual(run_scenario("alice", "", "alice", "alice")[0], [])

        # Completed review by alice, later release by bob: does NOT request bob
        self.assertEqual(run_scenario("bob", "", "alice", "alice")[0], [])

        # Historical review_request_removed only: does NOT request anyone
        self.assertEqual(run_scenario("bob", "", "", "alice")[0], [])

        # Failed /reviews API call fails closed: skips assignment with warning
        edits_fail_reviews, stdout_fail_reviews = run_scenario("alice", "", "", "", fail_reviews=True)
        self.assertEqual(edits_fail_reviews, [])
        self.assertIn("::warning::", stdout_fail_reviews)

        # Failed /timeline API call fails closed: skips assignment with warning
        edits_fail_timeline, stdout_fail_timeline = run_scenario("alice", "", "", "", fail_timeline=True)
        self.assertEqual(edits_fail_timeline, [])
        self.assertIn("::warning::", stdout_fail_timeline)

    def test_standing_branch_reuse_after_closed_and_squash_merged_pr(self) -> None:
        branch = "automation/sync-oz-agent-worker-docs"

        with tempfile.TemporaryDirectory() as tmpdir:
            tmp = Path(tmpdir)
            remote = tmp / "origin.git"
            subprocess.run(["git", "init", "--bare", str(remote)], check=True, capture_output=True)

            def git(cwd: Path, *args: str, check: bool = True) -> subprocess.CompletedProcess[str]:
                return subprocess.run(
                    ["git", "-C", str(cwd), "--no-pager", *args],
                    check=check,
                    capture_output=True,
                    text=True,
                )

            seed = tmp / "seed"
            subprocess.run(["git", "clone", str(remote), str(seed)], check=True, capture_output=True)
            git(seed, "config", "user.name", "Test")
            git(seed, "config", "user.email", "test@example.com")
            git(seed, "checkout", "-b", "main")
            doc = seed / "src" / "content" / "docs" / "factories" / "self-hosting" / "reference.mdx"
            doc.parent.mkdir(parents=True)
            doc.write_text("# Reference\n\nBase\n", encoding="utf-8")
            git(seed, "add", ".")
            git(seed, "commit", "-m", "initial")
            git(seed, "push", "-u", "origin", "main")
            subprocess.run(["git", "--git-dir", str(remote), "symbolic-ref", "HEAD", "refs/heads/main"], check=True)

            # Case 1: Closed (unmerged) PR leaves stale commit on remote standing branch
            git(seed, "checkout", "-b", branch, "origin/main")
            doc.write_text("# Reference\n\nBase\nAbandoned\n", encoding="utf-8")
            git(seed, "add", ".")
            git(seed, "commit", "-m", "abandoned sync")
            git(seed, "push", "-u", "origin", branch)

            closed_run = tmp / "closed_run"
            subprocess.run(["git", "clone", str(remote), str(closed_run)], check=True, capture_output=True)
            git(closed_run, "config", "user.name", "Test")
            git(closed_run, "config", "user.email", "test@example.com")
            git(closed_run, "fetch", "origin", "main")
            stale_tip = git(closed_run, "ls-remote", "--heads", "origin", f"refs/heads/{branch}").stdout.split()[0]
            git(closed_run, "checkout", "-B", branch, "origin/main")
            (closed_run / "src/content/docs/factories/self-hosting/reference.mdx").write_text(
                "# Reference\n\nBase\nNext sync after close\n", encoding="utf-8"
            )
            git(closed_run, "add", ".")
            git(closed_run, "commit", "-m", "next sync after close")

            ordinary_push = git(closed_run, "push", "origin", branch, check=False)
            self.assertNotEqual(ordinary_push.returncode, 0)

            lease_push = git(
                closed_run,
                "push",
                f"--force-with-lease=refs/heads/{branch}:{stale_tip}",
                "-u",
                "origin",
                branch,
            )
            self.assertEqual(lease_push.returncode, 0)
            after_close = git(closed_run, "show", f"origin/{branch}:src/content/docs/factories/self-hosting/reference.mdx").stdout
            self.assertIn("Next sync after close", after_close)
            self.assertNotIn("Abandoned", after_close)

            # Case 2: Squash-merged PR (without deleting remote standing branch)
            git(seed, "fetch", "origin", "main", branch)
            git(seed, "checkout", "-B", branch, f"origin/{branch}")
            doc.write_text("# Reference\n\nBase\nSquashed v1\n", encoding="utf-8")
            git(seed, "add", ".")
            git(seed, "commit", "-m", "squash part 1")
            doc.write_text("# Reference\n\nBase\nSquashed v1\nSquashed v2\n", encoding="utf-8")
            git(seed, "add", ".")
            git(seed, "commit", "-m", "squash part 2")
            git(seed, "push", "origin", branch)

            # Simulate GitHub squash-merge onto main while leaving remote standing branch intact
            git(seed, "checkout", "main")
            git(seed, "merge", "--squash", branch)
            git(seed, "commit", "-m", "squash merge sync PR")
            git(seed, "push", "origin", "main")

            squash_run = tmp / "squash_run"
            subprocess.run(["git", "clone", str(remote), str(squash_run)], check=True, capture_output=True)
            git(squash_run, "config", "user.name", "Test")
            git(squash_run, "config", "user.email", "test@example.com")
            git(squash_run, "fetch", "origin", "main")
            squash_stale_tip = git(squash_run, "ls-remote", "--heads", "origin", f"refs/heads/{branch}").stdout.split()[0]
            git(squash_run, "checkout", "-B", branch, "origin/main")
            (squash_run / "src/content/docs/factories/self-hosting/reference.mdx").write_text(
                "# Reference\n\nBase\nSquashed v1\nSquashed v2\nNext sync after squash\n", encoding="utf-8"
            )
            git(squash_run, "add", ".")
            git(squash_run, "commit", "-m", "next sync after squash")

            ordinary_after_squash = git(squash_run, "push", "origin", branch, check=False)
            self.assertNotEqual(ordinary_after_squash.returncode, 0)

            lease_after_squash = git(
                squash_run,
                "push",
                f"--force-with-lease=refs/heads/{branch}:{squash_stale_tip}",
                "-u",
                "origin",
                branch,
            )
            self.assertEqual(lease_after_squash.returncode, 0)
            after_squash = git(squash_run, "show", f"origin/{branch}:src/content/docs/factories/self-hosting/reference.mdx").stdout
            self.assertIn("Squashed v2", after_squash)
            self.assertIn("Next sync after squash", after_squash)

            # Lease rejects if remote moved after tip was recorded
            stale_lease = git(
                squash_run,
                "push",
                f"--force-with-lease=refs/heads/{branch}:{squash_stale_tip}",
                "origin",
                f"HEAD~1:refs/heads/{branch}",
                check=False,
            )
            self.assertNotEqual(stale_lease.returncode, 0)

    def test_enforce_forward_handles_stale_equal_divergent_and_manual_override(self) -> None:
        with tempfile.TemporaryDirectory() as tmpdir:
            repo = Path(tmpdir) / "worker"
            repo.mkdir()

            def git(*args: str) -> str:
                proc = subprocess.run(
                    ["git", "-C", str(repo), "--no-pager", *args],
                    check=True,
                    capture_output=True,
                    text=True,
                )
                return proc.stdout.strip()

            def commit_state(message: str, main_go: str) -> str:
                (repo / "main.go").write_text(main_go, encoding="utf-8")
                (repo / "internal" / "config").mkdir(parents=True, exist_ok=True)
                (repo / "internal" / "config" / "config.go").write_text(SAMPLE_CONFIG_GO, encoding="utf-8")
                (repo / "charts" / "oz-agent-worker").mkdir(parents=True, exist_ok=True)
                (repo / "charts" / "oz-agent-worker" / "values.yaml").write_text(SAMPLE_VALUES_YAML, encoding="utf-8")
                git("add", ".")
                git("-c", "user.name=Test", "-c", "user.email=test@example.com", "commit", "-m", message)
                return git("rev-parse", "HEAD")

            git("init", "-b", "main")
            sha_v1 = commit_state("v1", SAMPLE_MAIN_GO)
            sha_v2 = commit_state(
                "v2",
                SAMPLE_MAIN_GO.replace(
                    'CollectTaskLogs *bool    `help:"Collect logs" env:"OZ_COLLECT_TASK_LOGS"`',
                    'CollectTaskLogs *bool    `help:"Collect logs" env:"OZ_COLLECT_TASK_LOGS"`\n\tExtraFlag string `help:"Extra"`',
                ),
            )

            # Create a divergent branch off v1
            git("checkout", "-b", "side", sha_v1)
            sha_divergent = commit_state(
                "side",
                SAMPLE_MAIN_GO.replace(
                    'CollectTaskLogs *bool    `help:"Collect logs" env:"OZ_COLLECT_TASK_LOGS"`',
                    'CollectTaskLogs *bool    `help:"Collect logs" env:"OZ_COLLECT_TASK_LOGS"`\n\tSideFlag string `help:"Side"`',
                ),
            )

            def run_diff(base: str, head: str, enforce_forward: bool) -> subprocess.CompletedProcess[str]:
                cmd = [sys.executable, str(_SCRIPT), "diff", "--repo", str(repo), "--base", base, "--head", head]
                if enforce_forward:
                    cmd.append("--enforce-forward")
                return subprocess.run(cmd, capture_output=True, text=True, check=False)

            # 1. Forward automated run (v1 -> v2) succeeds and detects --extra-flag
            fwd = run_diff(sha_v1, sha_v2, enforce_forward=True)
            self.assertEqual(fwd.returncode, 0, fwd.stderr)
            fwd_data = json.loads(fwd.stdout)
            self.assertEqual(fwd_data["status"], "ok")
            self.assertEqual(fwd_data["relationship"], "forward")
            self.assertIn("--extra-flag", fwd_data["surfaces"]["cli_flags"]["added"])

            # 2. Out-of-order / stale release (checkpoint=v2, incoming source=v1) no-ops cleanly
            stale = run_diff(sha_v2, sha_v1, enforce_forward=True)
            self.assertEqual(stale.returncode, 0, stale.stderr)
            stale_data = json.loads(stale.stdout)
            self.assertEqual(stale_data["status"], "noop_stale")
            self.assertEqual(stale_data["relationship"], "stale")
            self.assertFalse(stale_data["has_changes"])
            self.assertEqual(stale_data["changed_doc_relevant_files"], [])

            # 3. Equal commit (checkpoint=v2, incoming source=v2) no-ops cleanly
            eq = run_diff(sha_v2, sha_v2, enforce_forward=True)
            self.assertEqual(eq.returncode, 0, eq.stderr)
            eq_data = json.loads(eq.stdout)
            self.assertEqual(eq_data["status"], "noop_stale")
            self.assertEqual(eq_data["relationship"], "equal")
            self.assertFalse(eq_data["has_changes"])

            # 4. Divergent histories (checkpoint=v2, incoming source=side) fails with exit 2
            div = run_diff(sha_v2, sha_divergent, enforce_forward=True)
            self.assertEqual(div.returncode, 2, f"expected exit 2, got {div.returncode}: {div.stdout}")
            self.assertIn("divergent", div.stderr.lower())

            # 5. Intentional manual base_ref_override (without --enforce-forward) still diffs non-linear refs
            manual = run_diff(sha_v2, sha_divergent, enforce_forward=False)
            self.assertEqual(manual.returncode, 0, manual.stderr)
            manual_data = json.loads(manual.stdout)
            self.assertEqual(manual_data["status"], "ok")
            self.assertEqual(manual_data["relationship"], "divergent")
            self.assertIn("--side-flag", manual_data["surfaces"]["cli_flags"]["added"])
            self.assertIn("--extra-flag", manual_data["surfaces"]["cli_flags"]["removed"])


if __name__ == "__main__":
    unittest.main()
