#!/usr/bin/env python3
"""Regression tests for audit_consistency.py."""

from __future__ import annotations

import copy
import concurrent.futures
import contextlib
import datetime as dt
import importlib.util
import io
import json
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path


SCRIPT = Path(__file__).with_name("audit_consistency.py")
SPEC = importlib.util.spec_from_file_location("audit_consistency", SCRIPT)
assert SPEC and SPEC.loader
audit = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(audit)


RULES = {
    "version": 1,
    "inventory": {
        "excluded_globs": ["changelog/**"],
        "excluded_paths": ["404.mdx"],
    },
    "default_precedence": ["authority", "docs-prose", "faq"],
    "categories": {
        "api": {"precedence": ["released-openapi", "docs-prose"]},
        "plan-gating": {"precedence": ["effective-billing-policy", "docs-prose"]},
    },
}


def claim(
    *,
    path: str = "page.mdx",
    heading: str = "Limits",
    topic: str = "plan-gating",
    entity: str = "codebase-context",
    predicate: str = "files-per-repo",
    value=5000,
    value_type: str = "integer",
    qualifiers=None,
    quote: str = "All plans support 5,000 files.",
    source_class: str = "docs-prose",
    line_start: int = 1,
    line_end: int = 1,
    polarity: str = "affirmative",
):
    return {
        "source": {
            "repository": "warpdotdev/docs",
            "path": path,
            "route": "/" + path,
            "heading": heading,
            "heading_anchor": audit.stable_heading_anchor(heading),
            "line_start": line_start,
            "line_end": line_end,
        },
        "category": topic,
        "topic": topic,
        "entity": entity,
        "predicate": predicate,
        "value": {"type": value_type, "normalized": value},
        "qualifiers": qualifiers or {},
        "polarity": polarity,
        "quote": quote,
        "source_class": source_class,
    }


def finding(*claims, severity="medium", confidence="high", rationale_class="typed"):
    return audit.normalize_finding({
        "title": "Conflicting limit",
        "category": "plan-gating",
        "severity": severity,
        "confidence": confidence,
        "topic": "plan-gating",
        "entity": "codebase-context",
        "predicate": "files-per-repo",
        "claims": list(claims),
        "verdict": "contradiction",
        "rationale_class": rationale_class,
        "canonical_source": "effective-billing-policy",
        "suggested_resolution_class": "align-prose",
    })


def write_claim_page(
    root: Path,
    path: str,
    quote: str,
    *,
    route: str | None = None,
    line: int = 1,
    **kwargs,
):
    target = root / path
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text("\n" * (line - 1) + quote + "\n")
    value = claim(
        path=path,
        quote=quote,
        line_start=line,
        line_end=line,
        **kwargs,
    )
    value["source"]["route"] = route or "/" + path.removesuffix(".mdx")
    value["source"]["content_sha256"] = audit.sha256_text(target.read_text())
    return value


def run_args(
    root: Path,
    claims_path: Path,
    *,
    state_dir: Path | None = None,
    inventory: Path | None = None,
    authorities: Path | None = None,
    no_state_write: bool = False,
    output_root: Path | None = None,
):
    output_root = output_root or root
    return type("Args", (), {
        "run_id": "test-run",
        "claims": str(claims_path),
        "repository_root": [f"warpdotdev/docs={root}"],
        "state_dir": str(state_dir or root / "state"),
        "inventory": str(inventory) if inventory else None,
        "authority_rules": str(audit.DEFAULT_AUTHORITY_RULES),
        "authorities": str(authorities) if authorities else None,
        "redirects": None,
        "suppressions": str(audit.DEFAULT_SUPPRESSIONS),
        "candidate_output": str(output_root / "candidates.json"),
        "source_commit": "abc123",
        "coverage": "complete",
        "source_availability": None,
        "model_calls": 0,
        "pages": 1,
        "characters": 100,
        "artifact_json": str(output_root / "artifact.json"),
        "artifact_markdown": str(output_root / "artifact.md"),
        "no_state_write": no_state_write,
        "model_identifier": "test-model",
    })


def verification_for(
    candidate,
    claims,
    *,
    verdict="contradiction",
    confidence="high",
    qualifier_status="complete",
    context_complete=True,
    extra_scope_quotes=None,
):
    return {
        "candidate_id": candidate["candidate_id"],
        "title": "Conflicting limit",
        "severity": "high",
        "confidence": confidence,
        "verdict": verdict,
        "rationale": "The verified public claims disagree.",
        "rationale_class": "verified-context",
        "canonical_source": "canonical-doc",
        "authority_reason": "Public canonical documentation owns this claim.",
        "suggested_resolution": "Align the non-canonical public explanation.",
        "suggested_resolution_class": "align-prose",
        "claim_ids": sorted(item["claim_id"] for item in claims),
        "scope_quotes": [
            {"source": item["source"], "quote": item["quote"]}
            for item in claims
        ] + list(extra_scope_quotes or []),
        "qualifier_status": qualifier_status,
        "context_complete": context_complete,
    }


class InventoryTests(unittest.TestCase):
    def test_inventory_excludes_history_and_redirect_paths(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "changelog").mkdir()
            (root / "changelog/2026.mdx").write_text("# 2026\nA plan supports 10 files.\n")
            (root / "404.mdx").write_text("# Missing\n")
            (root / "guide.mdx").write_text(
                "---\ntitle: Guide\n---\n# Guide\n## Limits\nBuild supports 10 files.\n"
            )
            inventory = audit.inventory_pages(root, RULES)
            self.assertEqual(set(inventory["pages"]), {"guide.mdx"})
            self.assertEqual(inventory["pages"]["guide.mdx"]["route"], "/guide/")
            self.assertEqual(inventory["counts"]["candidate_sections"], 1)

    def test_inventory_reuses_unchanged_page_and_full_invalidates_it(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "guide.mdx").write_text("# Guide\nBuild supports 10 files.\n")
            first = audit.inventory_pages(root, RULES)
            previous = {
                "extractor_version": audit.EXTRACTOR_VERSION,
                "model_contract_version": audit.MODEL_CONTRACT_VERSION,
                "pages": first["pages"],
            }
            second = audit.inventory_pages(root, RULES, previous)
            full = audit.inventory_pages(root, RULES, previous, full=True)
            self.assertEqual(second["changed_pages"], [])
            self.assertEqual(second["pages"]["guide.mdx"]["extraction_status"], "unchanged")
            self.assertEqual(full["pages"]["guide.mdx"]["extraction_status"], "invalidated")

    def test_inventory_includes_factual_page_introduction_before_first_heading(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "guide.mdx").write_text(
                "---\ntitle: Guide\n---\n"
                "Build supports 10 files.\n\n"
                "## Details\nNo limits are listed here.\n"
            )
            inventory = audit.inventory_pages(root, RULES)
            sections = inventory["pages"]["guide.mdx"]["candidate_sections"]
            self.assertEqual(sections[0]["heading"], "")
            self.assertEqual(sections[0]["line_start"], 4)


class EvidenceAndNormalizationTests(unittest.TestCase):
    def test_exact_quote_validation_accepts_exact_substring(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "page.mdx").write_text("First line\nExact quote here.\n")
            value = claim(
                quote="Exact quote",
                line_start=2,
                line_end=2,
            )
            audit.validate_claim_quote(value, {"warpdotdev/docs": root})

    def test_exact_quote_validation_rejects_unsupported_quote(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "page.mdx").write_text("First line\nExact quote here.\n")
            value = claim(
                quote="Paraphrased quote",
                line_start=2,
                line_end=2,
            )
            with self.assertRaises(audit.AuditError):
                audit.validate_claim_quote(value, {"warpdotdev/docs": root})

    def test_typed_normalization_converts_units_paths_and_plans(self):
        self.assertEqual(
            audit.normalize_typed_value({"type": "bytes", "normalized": "2 GB"})["normalized"],
            2_000_000_000,
        )
        self.assertEqual(
            audit.normalize_typed_value({"type": "duration", "normalized": "2 hours"})["normalized"],
            7200,
        )
        self.assertEqual(
            audit.normalize_typed_value({"type": "path", "normalized": "/runs/:run_id"})["normalized"],
            "/runs/{}",
        )
        self.assertEqual(
            audit.normalize_typed_value({"type": "plan", "normalized": "build max"})["normalized"],
            "MAX",
        )


class QualifierAndBlockingTests(unittest.TestCase):
    def test_disjoint_specific_qualifiers_are_not_compatible(self):
        compatible, conflicts, _ = audit.qualifier_compatibility(
            {"plans": ["free"]},
            {"plans": ["build"]},
        )
        self.assertFalse(compatible)
        self.assertEqual(conflicts, ["plans"])

    def test_universal_claim_is_compatible_with_specific_counterexample(self):
        compatible, conflicts, universal_specific = audit.qualifier_compatibility(
            {"plans": ["all"]},
            {"plans": ["free"]},
        )
        self.assertTrue(compatible)
        self.assertEqual(conflicts, [])
        self.assertTrue(universal_specific)

    def test_explicit_universal_exception_excludes_matching_specific_scope(self):
        compatible, conflicts, universal_specific = audit.qualifier_compatibility(
            {"actors": ["all"], "exceptions": ["api-key-runs"]},
            {"actors": ["api-key"]},
        )
        self.assertFalse(compatible)
        self.assertEqual(conflicts, ["explicit-exception"])
        self.assertTrue(universal_specific)

    def test_operating_system_install_method_and_version_controls(self):
        for key, left, right in (
            ("operating_systems", "macos", "windows"),
            ("install_methods", "direct", "homebrew"),
            ("versions", "<1.2", ">=1.2"),
        ):
            compatible, conflicts, _ = audit.qualifier_compatibility(
                {key: [left]},
                {key: [right]},
            )
            self.assertFalse(compatible)
            self.assertEqual(conflicts, [key])

    def test_candidate_blocking_never_compares_unrelated_predicates(self):
        left = claim(value=5000)
        right = claim(path="other.mdx", predicate="indices", value=3)
        self.assertEqual(audit.generate_candidates([left, right], RULES), [])

    def test_authority_centered_star_avoids_peer_quadratic_pairs(self):
        authority = claim(
            path="policy.yaml",
            value=3000,
            source_class="effective-billing-policy",
        )
        peers = [
            claim(path=f"page-{index}.mdx", value=5000 + index)
            for index in range(5)
        ]
        candidates = audit.generate_candidates([authority, *peers], RULES)
        self.assertEqual(len(candidates), 5)
        self.assertTrue(all(item["left"]["source_class"] == "effective-billing-policy" for item in candidates))

    def test_authority_selection_uses_category_registry(self):
        prose = claim(
            topic="api",
            entity="create-run",
            predicate="path",
            value="/agent/runs",
            value_type="path",
        )
        authority = claim(
            path="openapi.yaml",
            topic="api",
            entity="create-run",
            predicate="path",
            value="/agent/run",
            value_type="path",
            source_class="released-openapi",
        )
        candidate = audit.generate_candidates([prose, authority], RULES)[0]
        self.assertEqual(candidate["left"]["source_class"], "released-openapi")

    def test_free_text_differences_require_semantic_review(self):
        left = claim(value="available to teams", value_type="free-text")
        right = claim(
            path="other.mdx",
            value="available to individual users",
            value_type="free-text",
        )
        candidate = audit.generate_candidates([left, right], RULES)[0]
        self.assertFalse(candidate["exact_typed_mismatch"])


class ContextVerificationTests(unittest.TestCase):
    def test_missing_qualifier_evidence_downgrades_exact_mismatch(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            left = write_claim_page(root, "left.mdx", "Limit is 5,000.", value=5000)
            right = write_claim_page(root, "right.mdx", "Limit is 3,000.", value=3000)
            normalized = [audit.normalize_claim(item) for item in (left, right)]
            candidate = audit.generate_candidates(normalized, RULES)[0]
            result = audit.verified_finding_from_candidate(
                candidate,
                verification_for(
                    candidate,
                    normalized,
                    qualifier_status="unknown",
                ),
                {"warpdotdev/docs": root},
                "run-1",
                "abc123",
            )
            self.assertIsNotNone(result)
            self.assertEqual(result["confidence"], "medium")

    def test_adjacent_exception_context_suppresses_exact_mismatch(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            left = write_claim_page(
                root,
                "left.mdx",
                "All runs accept five images.",
                value=5,
            )
            right_path = root / "right.mdx"
            right_path.write_text(
                "API-key runs are the exception.\n"
                "API-key runs accept one image.\n"
            )
            right = claim(
                path="right.mdx",
                quote="API-key runs accept one image.",
                value=1,
                line_start=2,
                line_end=2,
            )
            right["source"]["content_sha256"] = audit.sha256_text(
                right_path.read_text()
            )
            normalized = [audit.normalize_claim(item) for item in (left, right)]
            candidate = audit.generate_candidates(normalized, RULES)[0]
            adjacent = {
                "source": {
                    **right["source"],
                    "line_start": 1,
                    "line_end": 1,
                },
                "quote": "API-key runs are the exception.",
            }
            result = audit.verified_finding_from_candidate(
                candidate,
                verification_for(
                    candidate,
                    normalized,
                    verdict="intentional-exception",
                    extra_scope_quotes=[adjacent],
                ),
                {"warpdotdev/docs": root},
                "run-1",
                "abc123",
            )
            self.assertIsNone(result)

    def test_incomplete_context_suppresses_exact_mismatch(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            left = write_claim_page(root, "left.mdx", "Limit is 5,000.", value=5000)
            right = write_claim_page(root, "right.mdx", "Limit is 3,000.", value=3000)
            normalized = [audit.normalize_claim(item) for item in (left, right)]
            candidate = audit.generate_candidates(normalized, RULES)[0]
            result = audit.verified_finding_from_candidate(
                candidate,
                verification_for(
                    candidate,
                    normalized,
                    context_complete=False,
                ),
                {"warpdotdev/docs": root},
                "run-1",
                "abc123",
            )
            self.assertIsNone(result)


class RedirectTests(unittest.TestCase):
    def load(self, entries):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "vercel.json"
            path.write_text(json.dumps({"redirects": [
                {"source": source, "destination": destination}
                for source, destination in entries
            ]}))
            return audit.load_verified_redirects(path)

    def test_slash_canonicalization_is_not_a_cycle_in_either_direction(self):
        for source, destination in (("/agents", "/agents/"), ("/agents/", "/agents")):
            with self.subTest(source=source):
                redirects = self.load([
                    ("/old", "/older/"), ("/older", "/agents/"),
                    (source, destination),
                ])
                self.assertNotIn("/agents", redirects)
                self.assertEqual(audit.canonical_redirect_route("/old", redirects), "/agents")
                old, new = claim(path="old.mdx"), claim(path="agents.mdx")
                old["source"]["route"], new["source"]["route"] = "/old/", "/agents/"
                self.assertEqual(
                    audit.normalize_claim(audit.apply_redirect_identity(old, redirects))["claim_id"],
                    audit.normalize_claim(audit.apply_redirect_identity(new, redirects))["claim_id"],
                )

    def test_genuine_self_and_multi_route_cycles_still_fail(self):
        for entries in (
            [("/agents", "/agents")],
            [("/agents/", "/agents/")],
            [("/a", "/b/"), ("/b", "/a/")],
        ):
            with self.subTest(entries=entries):
                redirects = self.load(entries)
                with self.assertRaisesRegex(audit.AuditError, "Redirect cycle"):
                    audit.canonical_redirect_route(entries[0][0], redirects)

    def test_repository_redirects_do_not_create_false_cycles(self):
        redirects = audit.load_verified_redirects(SCRIPT.parents[4] / "vercel.json")
        self.assertTrue(redirects)
        for route in sorted(set(redirects) | set(redirects.values())):
            audit.canonical_redirect_route(route, redirects)


class FingerprintAndLifecycleTests(unittest.TestCase):
    def setUp(self):
        self.left = claim()
        self.right = claim(path="policy.yaml", value=3000, source_class="effective-billing-policy")
        self.finding = finding(self.left, self.right)

    def test_claim_identity_ignores_line_and_quote_changes(self):
        changed = copy.deepcopy(self.left)
        changed["source"]["line_start"] = 40
        changed["source"]["line_end"] = 42
        changed["quote"] = "Every plan supports at least 5,000 files."
        before = audit.normalize_claim(self.left)
        after = audit.normalize_claim(changed)
        self.assertEqual(before["claim_id"], after["claim_id"])
        self.assertNotEqual(
            before["claim_content_fingerprint"],
            after["claim_content_fingerprint"],
        )

    def test_finding_identity_is_stable_across_content_change(self):
        changed_left = copy.deepcopy(self.left)
        changed_left["quote"] = "Every plan supports at least 5,000 files."
        changed = finding(changed_left, self.right)
        self.assertEqual(self.finding["finding_id"], changed["finding_id"])
        self.assertNotEqual(
            self.finding["finding_content_fingerprint"],
            changed["finding_content_fingerprint"],
        )

    def test_verified_redirect_preserves_claim_identity_and_provenance(self):
        old = claim(path="old.mdx")
        old["source"]["route"] = "/old"
        new = claim(path="new.mdx")
        new["source"]["route"] = "/new"
        redirects = {"/old": "/new"}
        old_normalized = audit.normalize_claim(
            audit.apply_redirect_identity(old, redirects)
        )
        new_normalized = audit.normalize_claim(
            audit.apply_redirect_identity(new, redirects)
        )
        self.assertEqual(old_normalized["claim_id"], new_normalized["claim_id"])
        self.assertEqual(old_normalized["source"]["path"], "old.mdx")
        self.assertEqual(new_normalized["source"]["path"], "new.mdx")

    def test_move_without_verified_redirect_changes_claim_identity(self):
        old = audit.normalize_claim(
            audit.apply_redirect_identity(claim(path="old.mdx"), {})
        )
        new = audit.normalize_claim(
            audit.apply_redirect_identity(claim(path="new.mdx"), {})
        )
        self.assertNotEqual(old["claim_id"], new["claim_id"])

    def test_all_lifecycle_transitions(self):
        new = audit.calculate_lifecycle([self.finding], {"findings": {}}, "run-1", True)
        current = next(iter(new["findings"].values()))
        self.assertEqual(current["lifecycle"], "new")

        existing = audit.calculate_lifecycle(
            [self.finding],
            {"findings": new["findings"]},
            "run-2",
            True,
        )
        self.assertEqual(next(iter(existing["findings"].values()))["lifecycle"], "existing")

        changed_finding = copy.deepcopy(self.finding)
        changed_finding["severity"] = "high"
        changed_finding = audit.normalize_finding(changed_finding)
        changed = audit.calculate_lifecycle(
            [changed_finding],
            {"findings": new["findings"]},
            "run-3",
            True,
        )
        self.assertEqual(next(iter(changed["findings"].values()))["lifecycle"], "changed")

        resolved = audit.calculate_lifecycle(
            [],
            {"findings": new["findings"]},
            "run-4",
            True,
        )
        tombstone = next(iter(resolved["findings"].values()))
        self.assertEqual(tombstone["lifecycle"], "resolved")
        self.assertEqual(tombstone["status"], "resolved")

        reopened = audit.calculate_lifecycle(
            [self.finding],
            {"findings": resolved["findings"]},
            "run-5",
            True,
        )
        reopened_finding = next(iter(reopened["findings"].values()))
        self.assertEqual(reopened_finding["lifecycle"], "changed")
        self.assertTrue(reopened_finding["reopened"])

    def test_incomplete_run_never_resolves_prior_finding(self):
        prior = audit.calculate_lifecycle([self.finding], {"findings": {}}, "run-1", True)
        partial = audit.calculate_lifecycle(
            [],
            {"findings": prior["findings"]},
            "run-2",
            False,
        )
        carried = next(iter(partial["findings"].values()))
        self.assertEqual(carried["status"], "active")
        self.assertEqual(carried["lifecycle"], "existing")
        self.assertTrue(carried["carried_forward_due_to_incomplete_run"])


class PriorFindingTests(unittest.TestCase):
    def setUp(self):
        self.claims = [
            claim(path="overview.mdx", topic="cli", value=5000),
            claim(path="reference.mdx", topic="cli", value=3000),
        ]
        self.candidate = audit.generate_candidates(self.claims, RULES)[0]
        self.saved = audit.normalize_finding({
            **finding(*reversed(self.claims)),
            "category": "permissions",
            "topic": "cli",
        })
        self.previous = {"findings": {self.saved["finding_id"]: self.saved}}

    def test_matches_stable_claim_pair_not_category_or_claim_order(self):
        result = audit.prior_finding_for_candidate(self.candidate, self.previous)
        self.assertEqual(result, self.saved)
        self.assertEqual(result["category"], "permissions")
        self.assertEqual(self.candidate["left"]["topic"], "cli")
        result["title"] = "Changed locally"
        self.assertEqual(self.saved["title"], "Conflicting limit")

    def test_no_match_returns_none_even_with_same_topic_and_category(self):
        unrelated = audit.normalize_finding({
            **finding(self.claims[0], claim(path="other.mdx", topic="cli")),
            "category": "cli",
            "topic": "cli",
        })
        previous = {"findings": {unrelated["finding_id"]: unrelated}}
        self.assertIsNone(audit.prior_finding_for_candidate(self.candidate, previous))
        self.assertIsNone(audit.prior_finding_for_candidate(self.candidate, {"findings": {}}))

    def test_ambiguous_saved_claim_pairs_are_rejected(self):
        duplicate = copy.deepcopy(self.saved)
        duplicate["category"] = "cli"
        duplicate = audit.normalize_finding(duplicate)
        previous = copy.deepcopy(self.previous)
        previous["findings"][duplicate["finding_id"]] = duplicate
        with self.assertRaisesRegex(audit.AuditError, "Multiple saved findings"):
            audit.prior_finding_for_candidate(self.candidate, previous)

    def test_command_reads_saved_state_without_mutating_it(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            state = root / "state"
            candidates = root / "candidates.json"
            audit.write_json(candidates, {"candidates": [self.candidate]})
            audit.write_json(state / "findings.json", self.previous)
            before = {path: path.read_bytes() for path in state.rglob("*") if path.is_file()}
            output = io.StringIO()
            with contextlib.redirect_stdout(output):
                status = audit.main([
                    "prior-finding", "--candidates", str(candidates),
                    "--candidate-id", self.candidate["candidate_id"],
                    "--state-dir", str(state),
                ])
            self.assertEqual(status, 0)
            self.assertEqual(json.loads(output.getvalue()), {
                "candidate_id": self.candidate["candidate_id"],
                "finding": self.saved,
            })
            self.assertEqual(before, {
                path: path.read_bytes() for path in state.rglob("*") if path.is_file()
            })

    def test_command_rejects_unknown_or_duplicate_candidate_ids(self):
        with tempfile.TemporaryDirectory() as directory:
            candidates = Path(directory) / "candidates.json"
            for items in ([], [self.candidate, self.candidate]):
                with self.subTest(candidates=len(items)):
                    audit.write_json(candidates, {"candidates": items})
                    output = io.StringIO()
                    errors = io.StringIO()
                    with contextlib.redirect_stdout(output), contextlib.redirect_stderr(errors):
                        status = audit.main([
                            "prior-finding", "--candidates", str(candidates),
                            "--candidate-id", self.candidate["candidate_id"],
                            "--state-dir", directory,
                        ])
                    self.assertEqual(status, 2)
                    self.assertEqual(output.getvalue(), "")
                    self.assertIn("exactly one candidate", errors.getvalue())


class PipelinePrepassTests(unittest.TestCase):
    def test_prepass_writes_semantic_candidates_without_state(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "page.mdx").write_text(
                "Available to teams.\nAvailable to individual users.\n"
            )
            claims_path = root / "claims.json"
            claims_path.write_text(json.dumps({
                "claims": [
                    claim(
                        quote="Available to teams.",
                        value="available to teams",
                        value_type="free-text",
                    ),
                    claim(
                        quote="Available to individual users.",
                        value="available to individual users",
                        value_type="free-text",
                        line_start=2,
                        line_end=2,
                    ),
                ]
            }))
            args = type("Args", (), {
                "run_id": "prepass",
                "claims": str(claims_path),
                "repository_root": [f"warpdotdev/docs={root}"],
                "state_dir": str(root / "state"),
                "inventory": None,
                "authority_rules": str(audit.DEFAULT_AUTHORITY_RULES),
                "authorities": None,
                "redirects": None,
                "suppressions": str(audit.DEFAULT_SUPPRESSIONS),
                "candidate_output": str(root / "candidates.json"),
                "source_commit": "abc123",
                "coverage": "complete",
                "source_availability": None,
                "model_calls": 0,
                "pages": 1,
                "characters": 52,
                "artifact_json": str(root / "artifact.json"),
                "artifact_markdown": str(root / "artifact.md"),
                "no_state_write": True,
                "model_identifier": "test-model",
            })
            audit.run_pipeline(args)
            candidates = json.loads((root / "candidates.json").read_text())
            artifact = json.loads((root / "artifact.json").read_text())
            self.assertEqual(candidates["summary"]["semantic_review_required"], 1)
            self.assertEqual(candidates["summary"]["exact_typed_mismatches"], 0)
            self.assertEqual(artifact["summary"]["active"], 0)
            self.assertEqual(artifact["coverage"], "partial")
            self.assertEqual(len(artifact["unverified_candidate_ids"]), 1)
            self.assertFalse((root / "state").exists())


class StateDurabilityTests(unittest.TestCase):
    def inventory_document(self, root, previous=None, max_pages=0):
        inventory = audit.inventory_pages(root, RULES, previous)
        changed = inventory["changed_pages"]
        selected = changed[:max_pages] if max_pages else changed
        backlog = changed[len(selected):]
        inventory["extraction_plan"] = {
            "selected_pages": selected,
            "backlog_pages": backlog,
            "selected_characters": sum(
                inventory["pages"][page]["character_count"]
                for page in selected
            ),
            "coverage": "partial" if backlog else "complete",
            "max_pages": max_pages,
            "max_characters": 0,
        }
        return inventory

    def run_inventory(self, docs_root, work_root, state, inventory, claims):
        inventory_path = work_root / "inventory.json"
        inventory_path.write_text(json.dumps(inventory))
        claims_path = work_root / "claims.json"
        claims_path.write_text(json.dumps({
            "claims": claims,
            "processed_pages": inventory["extraction_plan"]["selected_pages"],
        }))
        args = run_args(
            docs_root,
            claims_path,
            state_dir=state,
            inventory=inventory_path,
            output_root=work_root,
        )
        audit.run_pipeline(args)

    def test_deferred_shard_and_hash_survive_then_resume(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            docs_root = root / "docs"
            state = root / "state"
            original = [
                write_claim_page(
                    docs_root,
                    "a.mdx",
                    "A supports 10 files.",
                    entity="a",
                    value=10,
                ),
                write_claim_page(
                    docs_root,
                    "b.mdx",
                    "B supports 20 files.",
                    entity="b",
                    value=20,
                ),
            ]
            initial = self.inventory_document(docs_root)
            self.run_inventory(docs_root, root, state, initial, original)
            first_manifest = json.loads((state / "manifest.json").read_text())
            old_b_hash = first_manifest["pages"]["b.mdx"]["source_sha256"]
            old_b_shard = first_manifest["page_shards"]["b.mdx"]
            claim_args = type("Args", (), {
                "state_dir": str(state),
                "event_id": "scheduled-run",
                "at": "2026-07-06T17:00:00Z",
            })
            self.assertEqual(audit.schedule_claim_command(claim_args), 0)
            receipt_path = state / "schedule_claims/2026-07-06.json"
            receipt = receipt_path.read_text()

            changed_a = write_claim_page(
                docs_root,
                "a.mdx",
                "A supports 11 files.",
                entity="a",
                value=11,
            )
            write_claim_page(
                docs_root,
                "b.mdx",
                "B supports 21 files.",
                entity="b",
                value=21,
            )
            deferred = self.inventory_document(
                docs_root,
                first_manifest,
                max_pages=1,
            )
            self.run_inventory(
                docs_root,
                root,
                state,
                deferred,
                [changed_a],
            )
            deferred_manifest = json.loads((state / "manifest.json").read_text())
            self.assertEqual(
                deferred_manifest["pages"]["b.mdx"]["source_sha256"],
                old_b_hash,
            )
            self.assertEqual(
                deferred_manifest["page_shards"]["b.mdx"],
                old_b_shard,
            )
            self.assertEqual(deferred_manifest["backlog_pages"], ["b.mdx"])
            self.assertIn(
                "B supports 20 files.",
                (state / old_b_shard).read_text(),
            )
            self.assertEqual(receipt_path.read_text(), receipt)

            changed_b = write_claim_page(
                docs_root,
                "b.mdx",
                "B supports 21 files.",
                entity="b",
                value=21,
            )
            resumed = self.inventory_document(docs_root, deferred_manifest)
            self.assertEqual(
                resumed["extraction_plan"]["selected_pages"],
                ["b.mdx"],
            )
            self.run_inventory(
                docs_root,
                root,
                state,
                resumed,
                [changed_b],
            )
            final_manifest = json.loads((state / "manifest.json").read_text())
            self.assertEqual(final_manifest["backlog_pages"], [])
            self.assertEqual(
                final_manifest["pages"]["b.mdx"]["source_sha256"],
                audit.sha256_text((docs_root / "b.mdx").read_text()),
            )
            self.assertIn(
                "B supports 21 files.",
                (state / final_manifest["page_shards"]["b.mdx"]).read_text(),
            )
            self.assertEqual(receipt_path.read_text(), receipt)

    def test_state_replacement_failure_restores_prior_tree(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            state = root / "state"
            replacement = root / "replacement"
            state.mkdir()
            replacement.mkdir()
            (state / "marker").write_text("old")
            (replacement / "marker").write_text("new")
            calls = 0

            def fail_install(source, destination):
                nonlocal calls
                calls += 1
                if calls == 2:
                    raise OSError("injected replacement failure")
                source = Path(source)
                source.rename(destination)

            with self.assertRaises(OSError):
                audit.replace_state_tree(
                    state,
                    replacement,
                    replace_operation=fail_install,
                )
            self.assertEqual((state / "marker").read_text(), "old")
            self.assertFalse(state.with_name("state.previous").exists())


class SuppressionTests(unittest.TestCase):
    def setUp(self):
        self.finding = finding(
            claim(),
            claim(path="policy.yaml", value=3000, source_class="effective-billing-policy"),
        )

    def test_unexpired_suppression_removes_candidate(self):
        suppressions = {
            "suppressions": [{
                "id": "known",
                "finding_id": self.finding["finding_id"],
                "owner": "docs",
                "reason": "Intentional exception",
                "created": "2026-01-01",
                "expires": "2027-01-01",
            }]
        }
        active, suppressed, expired = audit.apply_suppressions(
            [self.finding], suppressions, dt.date(2026, 10, 5)
        )
        self.assertEqual(active, [])
        self.assertEqual(len(suppressed), 1)
        self.assertEqual(expired, [])

    def test_expired_suppression_returns_candidate_for_review(self):
        suppressions = {
            "suppressions": [{
                "id": "expired",
                "finding_id": self.finding["finding_id"],
                "owner": "docs",
                "reason": "Migration window",
                "created": "2025-01-01",
                "expires": "2026-01-01",
            }]
        }
        active, suppressed, expired = audit.apply_suppressions(
            [self.finding], suppressions, dt.date(2026, 10, 5)
        )
        self.assertEqual(len(active), 1)
        self.assertEqual(suppressed, [])
        self.assertEqual(len(expired), 1)


class AuthorityAdapterTests(unittest.TestCase):
    def test_tier_inheritance_merges_feature_policies(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "free.yaml").write_text(
                "id: FREE\npolicies:\n"
                "  - feature_type: CODEBASE_CONTEXT\n"
                "    feature_policy:\n"
                "      max_indices: \"3\"\n"
                "      max_files_per_repo: \"5000\"\n"
            )
            (root / "build.yaml").write_text(
                "id: BUILD\nextends: free.yaml\npolicies:\n"
                "  - feature_type: CODEBASE_CONTEXT\n"
                "    feature_policy:\n"
                "      max_files_per_repo: \"100000\"\n"
            )
            effective = audit.effective_tier(root / "build.yaml", {})
            policy = effective["policies"]["CODEBASE_CONTEXT"]
            self.assertEqual(policy["max_indices"], 3)
            self.assertEqual(policy["max_files_per_repo"], 100000)

    def test_private_authority_contract_is_consumed_without_public_leak(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            left = write_claim_page(
                root,
                "left.mdx",
                "All plans support 5,000 files.",
                value=5000,
            )
            right = write_claim_page(
                root,
                "right.mdx",
                "Free supports 3,000 files.",
                value=3000,
            )
            normalized = [audit.normalize_claim(item) for item in (left, right)]
            candidate = audit.generate_candidates(normalized, RULES)[0]
            authority = audit.authority_record(
                topic="plan-gating",
                entity="codebase-context",
                predicate="files-per-repo",
                value={"type": "integer", "normalized": 3000},
                qualifiers={"plans": ["free"]},
                source_class="effective-billing-policy",
                visibility="private",
                release_scope="effective-self-serve",
                repository="warpdotdev/warp-server",
                path="billing/config/tiers/free.yaml",
                source_commit="private-sha",
                evidence_hash="private-hash",
            )
            authorities_path = root / "authorities.json"
            authorities_path.write_text(json.dumps({
                "authority_records": [authority]
            }))
            claims_path = root / "claims.json"
            claims_path.write_text(json.dumps({
                "claims": [left, right],
                "adjudicated_findings": [
                    verification_for(candidate, normalized)
                ],
            }))
            args = run_args(
                root,
                claims_path,
                authorities=authorities_path,
            )
            audit.run_pipeline(args)
            artifact_text = (root / "artifact.json").read_text()
            candidate_text = (root / "candidates.json").read_text()
            state_text = "\n".join(
                path.read_text()
                for path in (root / "state").rglob("*.json")
            )
            for text in (artifact_text, candidate_text, state_text):
                self.assertNotIn("warp-server", text)
                self.assertNotIn("billing/config", text)
                self.assertNotIn("private-hash", text)
                self.assertNotIn("private-sha", text)
                self.assertNotIn(authority["authority_id"], text)
            artifact = json.loads(artifact_text)
            self.assertEqual(artifact["summary"]["active"], 1)
            self.assertEqual(
                artifact["authority_summary"]["private_transient"],
                1,
            )

    def test_private_claim_cannot_enter_generated_state(self):
        private = claim()
        private["source"]["repository"] = "warpdotdev/warp-server"
        private["source"]["visibility"] = "public"
        with self.assertRaises(audit.AuditError):
            audit.validate_public_claim(private)


class BenchmarkProductionPathTests(unittest.TestCase):
    def run_mutated_benchmark(self, mutate, *, update_fixture_pin=True):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            benchmark = json.loads(audit.DEFAULT_BENCHMARK.read_text())
            shutil.copytree(
                audit.REFERENCES_DIR / "benchmark_fixtures",
                root / "benchmark_fixtures",
            )
            case = benchmark["cases"][0]
            fixture_path = root / case["fixture"]
            extraction = json.loads(fixture_path.read_text())
            mutate(case, extraction, fixture_path)
            fixture_path.write_text(
                json.dumps(extraction, indent=2, sort_keys=True) + "\n"
            )
            if update_fixture_pin:
                case["fixture_sha256"] = audit.sha256_text(
                    fixture_path.read_text()
                )
            cases = root / "cases.json"
            output = root / "scorecard.json"
            cases.write_text(json.dumps(benchmark))
            args = type("Args", (), {
                "cases": str(cases),
                "authority_rules": str(audit.DEFAULT_AUTHORITY_RULES),
                "fixture_root": str(root),
                "output": str(output),
            })
            status = audit.benchmark_command(args)
            return status, json.loads(output.read_text())

    def test_path_quote_and_hash_mutations_fail_provenance(self):
        mutations = {
            "path": (
                lambda extraction: extraction["claims"][0]["source"].update({
                    "path": "missing.mdx",
                }),
                "Claim source does not exist",
            ),
            "quote": (
                lambda extraction: extraction["claims"][0].update({
                    "quote": "Unsupported paraphrase",
                }),
                "Claim quote is not an exact source substring",
            ),
            "hash": (
                lambda extraction: extraction["claims"][0]["source"].update({
                    "content_sha256": "0" * 64,
                }),
                "Claim source hash is stale",
            ),
        }
        for name, (mutate_extraction, expected_error) in mutations.items():
            with self.subTest(name=name):
                status, scorecard = self.run_mutated_benchmark(
                    lambda _case, extraction, _path: mutate_extraction(
                        extraction
                    )
                )
                first = scorecard["cases"][0]
                self.assertEqual(status, 1)
                self.assertEqual(first["predicted"], "invalid-production-path")
                self.assertIn(
                    expected_error,
                    first["production_path_error"],
                )
                self.assertFalse(
                    scorecard["thresholds"]["production_path_has_no_errors"]
                )

    def test_unpinned_extraction_mutation_fails_fixture_fingerprint(self):
        status, scorecard = self.run_mutated_benchmark(
            lambda _case, extraction, _path: extraction.update({
                "model_identifier": "mutated",
            }),
            update_fixture_pin=False,
        )
        first = scorecard["cases"][0]
        self.assertEqual(status, 1)
        self.assertEqual(first["predicted"], "invalid-production-path")
        self.assertIn(
            "extraction fixture fingerprint mismatch",
            first["production_path_error"],
        )

    def test_extraction_failure_fails_production_path_gate(self):
        status, scorecard = self.run_mutated_benchmark(
            lambda _case, extraction, _path: extraction.update({
                "extraction_failures": ["injected extraction failure"],
            })
        )
        first = scorecard["cases"][0]
        self.assertEqual(status, 1)
        self.assertEqual(first["predicted"], "invalid-production-path")
        self.assertIn("unresolved failures", first["production_path_error"])
        self.assertFalse(scorecard["thresholds"]["production_path_has_no_errors"])

    def test_incorrect_adjudication_fails_falconer_gate(self):
        status, scorecard = self.run_mutated_benchmark(
            lambda _case, extraction, _path: (
                extraction["adjudicated_findings"][0].update({
                    "verdict": "insufficient-evidence",
                })
            )
        )
        first = scorecard["cases"][0]
        self.assertEqual(status, 1)
        self.assertEqual(first["expected"], "contradiction")
        self.assertEqual(first["predicted"], "insufficient-evidence")
        self.assertFalse(first["passed"])
        self.assertFalse(scorecard["thresholds"]["all_24_accounted_for"])


class GuardTests(unittest.TestCase):
    def test_schedule_guard_accepts_daylight_and_standard_windows(self):
        daylight = type("Args", (), {"at": "2026-07-06T17:00:00Z"})
        standard = type("Args", (), {"at": "2026-12-07T18:00:00Z"})
        self.assertEqual(audit.schedule_guard_command(daylight), 0)
        self.assertEqual(audit.schedule_guard_command(standard), 0)

    def test_schedule_guard_rejects_inactive_paired_schedule(self):
        inactive = type("Args", (), {"at": "2026-07-06T18:00:00Z"})
        self.assertEqual(audit.schedule_guard_command(inactive), 10)

    def test_concurrent_active_invocations_mutate_and_notify_once(self):
        with tempfile.TemporaryDirectory() as directory:
            state = Path(directory) / "state"
            mutations = []
            notifications = []

            def invoke(index):
                args = type("Args", (), {
                    "state_dir": str(state),
                    "event_id": f"run-{index}",
                    "at": "2026-07-06T17:00:00Z",
                })
                status = audit.schedule_claim_command(args)
                if status == 0:
                    mutations.append(args.event_id)
                    notifications.append(args.event_id)
                return status

            with concurrent.futures.ThreadPoolExecutor(max_workers=8) as executor:
                statuses = list(executor.map(invoke, range(8)))

            self.assertEqual(statuses.count(0), 1)
            self.assertEqual(statuses.count(11), 7)
            self.assertEqual(len(mutations), 1)
            self.assertEqual(len(notifications), 1)
            receipts = list((state / "schedule_claims").glob("*.json"))
            self.assertEqual([path.name for path in receipts], ["2026-07-06.json"])
            receipt = json.loads(receipts[0].read_text())
            self.assertEqual(receipt["business_date"], "2026-07-06")
            self.assertEqual(receipt["event_id"], mutations[0])


class NotificationTests(unittest.TestCase):
    def render(self, artifact):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            artifact_path = root / "artifact.json"
            output_path = root / "notification.json"
            artifact_path.write_text(json.dumps(artifact))
            args = type("Args", (), {
                "artifact": str(artifact_path),
                "output": str(output_path),
                "run_url": "https://example.test/run",
                "state_pr_url": "https://example.test/pr",
            })
            audit.notification_command(args)
            return json.loads(output_path.read_text())

    def test_high_confidence_change_produces_one_payload(self):
        result = self.render({
            "run_id": "run-1",
            "coverage": "complete",
            "summary": {"new": 1, "changed": 0, "resolved": 0, "active": 1},
            "lifecycle_changes": [{
                "finding_id": "sha256:" + "a" * 64,
                "title": "Conflicting limit",
                "severity": "high",
                "confidence": "high",
            }],
        })
        self.assertTrue(result["should_post"])
        self.assertEqual(len(result["actionable_finding_ids"]), 1)
        self.assertEqual(result["message"].count("Docs consistency audit"), 1)

    def test_unchanged_run_has_no_payload(self):
        result = self.render({
            "run_id": "run-2",
            "coverage": "complete",
            "summary": {"new": 0, "changed": 0, "resolved": 0, "active": 1},
            "lifecycle_changes": [],
        })
        self.assertFalse(result["should_post"])
        self.assertIsNone(result["message"])

    def test_blocked_run_produces_payload_without_findings(self):
        result = self.render({
            "run_id": "run-3",
            "coverage": "blocked",
            "summary": {},
            "lifecycle_changes": [],
        })
        self.assertTrue(result["should_post"])
        self.assertEqual(result["reason"], "blocked")
        self.assertIn("could not check docs", result["message"])
        self.assertIn("no failure reason was recorded", result["message"])
        self.assertIn("count is unknown", result["message"])
        self.assertNotIn("0 new", result["message"])

    def test_blocked_run_explains_coverage_history_and_next_action(self):
        result = self.render({
            "run_id": "do-not-put-this-in-the-headline",
            "coverage": "blocked",
            "failure": {"stage": "redirect-normalization", "code": "redirect-cycle"},
            "summary": {"active": 2},
            "report_context": {
                "pages_extracted": 0, "total_pages": 390,
                "prior_state_available": True, "last_completed_run": None,
            },
            "lifecycle_changes": [],
        })
        message = result["message"]
        for expected in (
            "could not check docs", "redirect checker detected a loop",
            "0/390 pages scanned", "No new results", "2 previously active findings",
            "not rechecked", "Next action",
            "No completed full audit yet", "<https://example.test/run|Run details>",
            "<https://example.test/pr|Audit history (state only, no docs fixes)>",
        ):
            self.assertIn(expected, message)
        self.assertNotIn("do-not-put-this-in-the-headline", message)

    def artifact(self, coverage="complete", **changes):
        item = finding(claim(path="one.mdx"), claim(path="two.mdx", value=3000))
        item.update({
            "lifecycle": "new",
            "rationale": "The overview and reference give different file limits.",
            "suggested_resolution": "Confirm the limit, then align the overview.",
            **changes,
        })
        return {
            "coverage": coverage,
            "summary": {"new": 1, "changed": 0, "resolved": 0, "existing": 2, "active": 3},
            "report_context": {"pages_extracted": 8, "total_pages": 390, "carried_forward": 2},
            "lifecycle_changes": [item],
        }

    def test_complete_message_has_conflict_pages_and_action(self):
        message = self.render(self.artifact())["message"]
        for expected in (
            "audit completed", "1 new · 3 active total | 8/390 pages scanned",
            "(new · medium)", "overview and reference",
            "<https://docs.warp.dev/one.mdx|/one.mdx>", "Confirm the limit",
        ):
            self.assertIn(expected, message)
        self.assertNotIn("0 changed", message)
        self.assertNotIn("0 resolved", message)
        self.assertNotIn("high confidence", message)

    def test_partial_message_does_not_imply_complete_verification(self):
        message = self.render(self.artifact("partial"))["message"]
        self.assertIn("partial audit", message)
        self.assertIn("8/390 pages scanned", message)
        self.assertIn("2 older findings carried forward without rechecking; none resolved.", message)
        self.assertNotIn("audit completed", message)

    def test_resolved_finding_does_not_request_an_edit(self):
        message = self.render(self.artifact(lifecycle="resolved", reopened=True))["message"]
        self.assertIn("(resolved · medium)", message)
        self.assertIn("Resolved — no edit needed", message)
        self.assertNotIn("Confirm the limit", message)

    def test_partial_or_blocked_never_announces_resolution(self):
        for coverage in ("partial", "blocked"):
            artifact = self.artifact(coverage, lifecycle="resolved")
            result = self.render(artifact)
            self.assertEqual(result["actionable_finding_ids"], [])
            if coverage == "partial":
                self.assertFalse(result["should_post"])

    def test_policy_findings_require_human_review(self):
        message = self.render(self.artifact(requires_human_review=True))["message"]
        self.assertIn("Needs human policy review", message)
        self.assertNotIn("Confirm the limit", message)
        message = self.render(self.artifact(category="privacy"))["message"]
        self.assertIn("Needs human policy review", message)

    def test_reopened_findings_are_named(self):
        message = self.render(self.artifact(lifecycle="changed", reopened=True))["message"]
        self.assertIn("(reopened ·", message)

    def test_slack_text_truncates_cleanly_at_sentence_or_word_boundary(self):
        truncated = audit.slack_text(
            "Alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi",
            limit=40,
        )
        self.assertLessEqual(len(truncated), 40)
        self.assertEqual(truncated, "Alpha beta gamma delta epsilon zeta…")
        sentence_cut = audit.slack_text(
            "First complete sentence ends here. The second sentence would be cut off.",
            limit=45,
        )
        self.assertEqual(sentence_cut, "First complete sentence ends here.")

    def test_changes_are_severity_ordered_and_limited_to_three(self):
        artifact = self.artifact()
        artifact["lifecycle_changes"] = [
            {**artifact["lifecycle_changes"][0], "finding_id": str(i),
             "severity": severity, "title": f"Finding {i}"}
            for i, severity in enumerate(("low", "high", "medium", "high"))
        ]
        message = self.render(artifact)["message"]
        self.assertLess(message.index("Finding 1"), message.index("Finding 3"))
        self.assertLess(message.index("Finding 3"), message.index("Finding 2"))
        self.assertNotIn("Finding 0", message)
        self.assertIn("+1 more in audit history.", message)

    def test_low_confidence_and_existing_findings_remain_silent(self):
        for changes in ({"confidence": "low"}, {"lifecycle": "existing"}):
            result = self.render(self.artifact(**changes))
            self.assertFalse(result["should_post"])
            self.assertIsNone(result["message"])

    def test_high_severity_medium_confidence_still_posts(self):
        result = self.render(self.artifact(severity="high", confidence="medium"))
        self.assertTrue(result["should_post"])

    def test_private_evidence_is_rejected(self):
        artifact = self.artifact()
        artifact["lifecycle_changes"][0]["rationale"] = "warpdotdev/warp-server"
        with self.assertRaises(audit.AuditError):
            self.render(artifact)
        artifact = self.artifact()
        artifact["lifecycle_changes"][0]["claims"][0]["source"]["visibility"] = "private"
        with self.assertRaises(audit.AuditError):
            self.render(artifact)

    def test_slack_markup_is_escaped_and_urls_are_validated(self):
        message = self.render(self.artifact(title="<!channel> <https://evil.test|click>"))["message"]
        self.assertNotIn("<!channel>", message)
        self.assertIn("&lt;!channel&gt;", message)
        for url in ("http://example.test", "https://user:password@example.test", "https://x|bad"):
            with self.assertRaises(audit.AuditError):
                audit.slack_link(url, "Run details")


class BlockedReportTests(unittest.TestCase):
    def test_early_failure_without_state_records_unknown_counts(self):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / "blocked.json"
            self.assertEqual(audit.main([
                "blocked-report", "--run-id", "run-1", "--stage", "preflight",
                "--code", "state-unavailable", "--output", str(output),
            ]), 0)
            artifact = json.loads(output.read_text())
            message = audit.render_notification(artifact)["message"]
            self.assertIn("Saved audit history could not be loaded safely", message)
            self.assertIn("page coverage unknown", message)
            self.assertNotIn("0/0", message)

    def test_blocked_report_reads_but_does_not_modify_prior_state(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            state = root / "state"
            state.mkdir()
            audit.write_json(state / "manifest.json", {"last_completed_run": None})
            audit.write_json(state / "findings.json", {"findings": {
                "active": {"status": "active"}, "resolved": {"status": "resolved"},
            }})
            before = {path: path.read_bytes() for path in state.iterdir()}
            output = root / "blocked.json"
            self.assertEqual(audit.main([
                "blocked-report", "--run-id", "run-1", "--stage", "comparison",
                "--code", "comparison-failed", "--state-dir", str(state),
                "--pages", "8", "--total-pages", "390", "--output", str(output),
            ]), 0)
            artifact = json.loads(output.read_text())
            self.assertEqual(artifact["summary"]["active"], 1)
            self.assertEqual(artifact["lifecycle_changes"], [])
            self.assertEqual(before, {path: path.read_bytes() for path in state.iterdir()})

    def test_invalid_counts_fail_without_writing_report(self):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / "blocked.json"
            for pages, total in (("-1", "390"), ("391", "390")):
                self.assertEqual(audit.main([
                    "blocked-report", "--run-id", "run-1", "--stage", "inventory",
                    "--code", "unknown", "--pages", pages, "--total-pages", total,
                    "--output", str(output),
                ]), 2)
                self.assertFalse(output.exists())


    def test_report_cannot_overwrite_saved_state(self):
        with tempfile.TemporaryDirectory() as directory:
            state = Path(directory)
            target = state / "manifest.json"
            target.write_text('{"last_completed_run": null}')
            before = target.read_bytes()
            self.assertEqual(audit.main([
                "blocked-report", "--run-id", "run-1", "--stage", "comparison",
                "--code", "comparison-failed", "--state-dir", str(state),
                "--output", str(target),
            ]), 2)
            self.assertEqual(target.read_bytes(), before)


class TestFalconerAuditHardening(unittest.TestCase):
    def test_api_authority_compares_singleton_claim_and_requires_adjudication(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            spec_path = root / "developers/agent-api-openapi.yaml"
            spec_path.parent.mkdir()
            spec_path.write_text(
                "openapi: 3.0.3\npaths:\n  /agent/runs:\n    get:\n"
                "      parameters:\n        - name: name\n          in: query\n"
            )
            item = audit.parse_openapi_query_parameters(spec_path.read_text())[0]
            authority = audit.authority_record(
                topic="api-parameter",
                entity=f"{item['method']} {item['path']}:{item['name']}",
                predicate="query-parameter",
                value={"type": "parameter", "normalized": item["name"]},
                qualifiers={"release_statuses": ["ga"]},
                source_class="released-openapi",
                visibility="public",
                release_scope="released-public-openapi",
                repository="warpdotdev/docs",
                path="developers/agent-api-openapi.yaml",
                source_commit="abc123",
                evidence_hash=audit.sha256_text(spec_path.read_text()),
                quote=item["quote"],
                line_start=item["line_start"],
                line_end=item["line_end"],
            )
            authorities = root / "authorities.json"
            audit.write_json(authorities, {"authority_records": [authority]})
            claims_path = root / "claims.json"
            wrong_claim = write_claim_page(
                root, "api.mdx", "GET /agent/runs filters by config_name.",
                topic="api-parameter", entity="GET /agent/runs:name",
                predicate="query-parameter", value="config_name",
                value_type="parameter",
            )
            audit.write_json(claims_path, {"claims": [wrong_claim]})
            args = run_args(root, claims_path, authorities=authorities)
            self.assertEqual(audit.run_pipeline(args), 0)
            candidates = audit.load_json(Path(args.candidate_output))["candidates"]
            self.assertEqual(len(candidates), 1)
            candidate = candidates[0]
            self.assertTrue(candidate["exact_typed_mismatch"])
            self.assertEqual(candidate["left"]["value"]["normalized"], "name")
            self.assertEqual(candidate["right"]["value"]["normalized"], "config_name")
            audit.validate_claim_quote(candidate["left"], {"warpdotdev/docs": root})
            artifact = audit.load_json(Path(args.artifact_json))
            self.assertEqual(artifact["coverage"], "partial")
            self.assertEqual(artifact["summary"]["active"], 0)

            adjudication = verification_for(
                candidate, [candidate["left"], candidate["right"]],
            )
            audit.write_json(claims_path, {
                "claims": [wrong_claim], "adjudicated_findings": [adjudication],
            })
            self.assertEqual(audit.run_pipeline(args), 0)
            self.assertEqual(audit.validate_state_tree(Path(args.state_dir)), [])
            artifact = audit.load_json(Path(args.artifact_json))
            self.assertEqual(artifact["summary"]["active"], 1)

            (root / "api.mdx").write_text("Changed page awaiting extraction.\n")
            inventory = root / "inventory.json"
            audit.write_json(inventory, {
                "pages": {"api.mdx": {"extraction_status": "changed"}},
                "extraction_plan": {
                    "selected_pages": [], "backlog_pages": ["api.mdx"],
                },
            })
            args.inventory = str(inventory)
            audit.write_json(claims_path, {"claims": []})
            self.assertEqual(audit.run_pipeline(args), 0)
            artifact = audit.load_json(Path(args.artifact_json))
            self.assertEqual(artifact["coverage"], "partial")
            self.assertEqual(artifact["summary"]["active"], 1)
            self.assertEqual(artifact["summary"]["candidate_pairs"], 0)
            self.assertEqual(audit.validate_state_tree(Path(args.state_dir)), [])
            args.inventory = None

            for entity, value, qualifiers in (
                ("GET /agent/runs:name", "name", {}),
                ("POST /agent/runs:name", "config_name", {}),
                ("GET /agent/runs:name", "config_name", {"release_statuses": ["beta"]}),
            ):
                with self.subTest(entity=entity, value=value, qualifiers=qualifiers):
                    doc_claim = write_claim_page(
                        root, "api.mdx", f"The query parameter is {value}.",
                        topic="api-parameter", entity=entity,
                        predicate="query-parameter", value=value,
                        value_type="parameter", qualifiers=qualifiers,
                    )
                    audit.write_json(claims_path, {"claims": [doc_claim]})
                    self.assertEqual(audit.run_pipeline(args), 0)
                    self.assertEqual(
                        audit.load_json(Path(args.candidate_output))["candidates"], [],
                    )

    def test_sync_authorities_fast_forwards_clean_repo_and_rejects_dirty(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            origin = root / "origin.git"
            work = root / "work"
            subprocess.run(["git", "init", "--bare", "-b", "main", str(origin)], check=True, capture_output=True)
            subprocess.run(["git", "clone", str(origin), str(work)], check=True, capture_output=True)
            subprocess.run(["git", "-C", str(work), "config", "user.email", "test@example.com"], check=True)
            subprocess.run(["git", "-C", str(work), "config", "user.name", "Test"], check=True)
            (work / "file.txt").write_text("v1\n")
            subprocess.run(["git", "-C", str(work), "add", "file.txt"], check=True)
            subprocess.run(["git", "-C", str(work), "commit", "-m", "v1"], check=True, capture_output=True)
            subprocess.run(["git", "-C", str(work), "push", "origin", "main"], check=True, capture_output=True)
            # Push a second commit from another clone so work is behind origin/main
            other = root / "other"
            subprocess.run(["git", "clone", str(origin), str(other)], check=True, capture_output=True)
            subprocess.run(["git", "-C", str(other), "config", "user.email", "test@example.com"], check=True)
            subprocess.run(["git", "-C", str(other), "config", "user.name", "Test"], check=True)
            (other / "file.txt").write_text("v2\n")
            subprocess.run(["git", "-C", str(other), "add", "file.txt"], check=True)
            subprocess.run(["git", "-C", str(other), "commit", "-m", "v2"], check=True, capture_output=True)
            subprocess.run(["git", "-C", str(other), "push", "origin", "main"], check=True, capture_output=True)
            expected_head = subprocess.run(
                ["git", "-C", str(other), "rev-parse", "HEAD"],
                check=True, capture_output=True, text=True,
            ).stdout.strip()

            synced = audit.sync_read_only_repo(work)
            self.assertTrue(synced["synced"])
            self.assertEqual(synced["default_branch"], "main")
            self.assertEqual(synced["commit"], expected_head)

            # Dirty tree must fail loud
            (work / "file.txt").write_text("dirty\n")
            with self.assertRaises(audit.AuditError):
                audit.sync_read_only_repo(work)

    def test_inventory_prioritizes_backlog_and_tracks_full_corpus(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            docs_repo = root / "docs"
            content = docs_repo / "src/content/docs"
            content.mkdir(parents=True)
            subprocess.run(["git", "init", "-b", "main", str(docs_repo)], check=True, capture_output=True)
            subprocess.run(["git", "-C", str(docs_repo), "config", "user.email", "t@e.com"], check=True)
            subprocess.run(["git", "-C", str(docs_repo), "config", "user.name", "T"], check=True)
            for name in ("a.mdx", "b.mdx", "c.mdx"):
                (content / name).write_text(f"---\ntitle: {name}\n---\nDefault is true.\n")
            subprocess.run(["git", "-C", str(docs_repo), "add", "."], check=True)
            subprocess.run(["git", "-C", str(docs_repo), "commit", "-m", "init"], check=True, capture_output=True)

            inv1 = root / "inv1.json"
            self.assertEqual(audit.main([
                "inventory", "--docs-repo", str(docs_repo),
                "--max-pages", "1", "--output", str(inv1),
            ]), 0)
            d1 = json.loads(inv1.read_text())
            self.assertEqual(d1["extraction_plan"]["selected_pages"], ["src/content/docs/a.mdx"])
            self.assertEqual(d1["extraction_plan"]["backlog_pages"], ["src/content/docs/b.mdx", "src/content/docs/c.mdx"])
            self.assertEqual(d1["extraction_plan"]["deterministic_full_corpus_count"], 3)

            # Round-trip through run_pipeline writing persisted state/manifest.json
            state_dir = root / "state"
            claims_path = root / "claims.json"
            claims_path.write_text(json.dumps({
                "schema_version": 1,
                "processed_pages": ["src/content/docs/a.mdx"],
                "claims": [],
                "adjudicated_findings": [],
                "extraction_failures": [],
            }))
            self.assertEqual(audit.main([
                "run",
                "--claims", str(claims_path),
                "--inventory", str(inv1),
                "--repository-root", f"warpdotdev/docs={docs_repo}",
                "--state-dir", str(state_dir),
                "--artifact-json", str(root / "art.json"),
                "--artifact-markdown", str(root / "art.md"),
                "--source-commit", "abc123",
            ]), 0)
            saved_manifest = json.loads((state_dir / "manifest.json").read_text())
            self.assertEqual(
                saved_manifest["backlog_pages"],
                ["src/content/docs/b.mdx", "src/content/docs/c.mdx"],
            )

            # Second inventory using the persisted state/manifest.json prioritizes top-level backlog_pages
            inv2 = root / "inv2.json"
            self.assertEqual(audit.main([
                "inventory", "--docs-repo", str(docs_repo),
                "--previous-manifest", str(state_dir / "manifest.json"),
                "--full", "--max-pages", "1", "--output", str(inv2),
            ]), 0)
            d2 = json.loads(inv2.read_text())
            self.assertEqual(d2["extraction_plan"]["selected_pages"], ["src/content/docs/b.mdx"])
            self.assertEqual(d2["extraction_plan"]["deterministic_full_corpus_count"], 3)

    def test_deterministic_full_corpus_source_vs_docs_outside_extraction_window(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            docs_repo = root / "docs"
            content = docs_repo / "src/content/docs"
            content.mkdir(parents=True)
            subprocess.run(["git", "init", "-b", "main", str(docs_repo)], check=True, capture_output=True)
            subprocess.run(["git", "-C", str(docs_repo), "config", "user.email", "t@e.com"], check=True)
            subprocess.run(["git", "-C", str(docs_repo), "config", "user.name", "T"], check=True)
            # Page a.mdx is selected by --max-pages 1; pages b/c/d are in backlog_pages (outside LLM window)
            (content / "a.mdx").write_text("---\ntitle: Clean\n---\nNothing wrong here.\n")
            (content / "b-settings.mdx").write_text(
                "---\ntitle: Settings\n---\n## Privacy\n"
                "* `agents.cloud_conversation_storage_enabled` — Default: `false`.\n"
            )
            (content / "c-slash.mdx").write_text(
                "---\ntitle: Forking\n---\n## Slash\n"
                "Type `/fork from` to branch from an earlier query.\n"
            )
            (content / "d-shortcuts.mdx").write_text(
                "---\ntitle: Shortcuts\n---\n## Keys\n"
                "* **Open conversation selector** - `⌘Y` (macOS) / `Ctrl+Y` (Windows/Linux)\n"
            )
            subprocess.run(["git", "-C", str(docs_repo), "add", "."], check=True)
            subprocess.run(["git", "-C", str(docs_repo), "commit", "-m", "init"], check=True, capture_output=True)

            # Real temporary warp source repo parsed by the actual adapters
            warp_repo = root / "warp"
            (warp_repo / "app/src/settings").mkdir(parents=True)
            (warp_repo / "app/src/settings/privacy.rs").write_text(
                'define_settings_group!(WarpDrivePrivacySettings, settings: [\n'
                '    is_cloud_conversation_storage_enabled: IsCloudConversationStorageEnabled {\n'
                '        type: bool,\n'
                '        default: true,\n'
                '        private: false,\n'
                '        toml_path: "agents.cloud_conversation_storage_enabled",\n'
                '    },\n'
                ']);\n'
            )
            sc_dir = warp_repo / "app/src/search/slash_command_menu/static_commands"
            sc_dir.mkdir(parents=True)
            (sc_dir / "commands.rs").write_text(
                'pub const FORK_FROM: StaticCommand = StaticCommand {\n'
                '    name: "/fork-from",\n'
                '};\n'
            )
            (sc_dir / "bindings.rs").write_text(
                'pub fn default_binding_for_command(name: &\'static str) {\n'
                '    match name {\n'
                '        "/conversations" => DefaultSlashCommandBinding::PerPlatform(PerPlatformKeystroke {\n'
                '            mac: "cmd-y",\n'
                '            linux_and_windows: "ctrl-shift-Y",\n'
                '        }),\n'
                '        _ => DefaultSlashCommandBinding::None,\n'
                '    }\n'
                '}\n'
            )

            settings_defaults = audit.parse_settings_defaults(warp_repo)
            slash_cmds, slash_shortcuts = audit.parse_static_slash_commands(warp_repo)
            records = []
            for item in settings_defaults:
                records.append(audit.authority_record(
                    topic="settings-default",
                    entity=item["toml_path"],
                    predicate="default-value",
                    value=item["value"],
                    qualifiers={"release_statuses": ["ga"]},
                    source_class="public-source-derived",
                    visibility="public",
                    release_scope="public-ga",
                    repository="warpdotdev/warp",
                    path=item["path"],
                    source_commit="warp123",
                    evidence_hash=item["evidence_hash"],
                    quote=item["quote"],
                    line_start=item["line_start"],
                    line_end=item["line_end"],
                ))
            for item in slash_cmds:
                records.append(audit.authority_record(
                    topic="slash-command",
                    entity=item["name"],
                    predicate="defined",
                    value={"type": "boolean", "normalized": True},
                    qualifiers={"release_statuses": ["ga"]},
                    source_class="public-source-derived",
                    visibility="public",
                    release_scope="public-ga",
                    repository="warpdotdev/warp",
                    path=item["path"],
                    source_commit="warp123",
                    evidence_hash=item["evidence_hash"],
                    quote=item["quote"],
                    line_start=item["line_start"],
                    line_end=item["line_end"],
                ))
            for item in slash_shortcuts:
                records.append(audit.authority_record(
                    topic="keyboard-shortcut",
                    entity=item["command"],
                    predicate="default-shortcut",
                    value={"type": "free-text", "normalized": item["keystroke"]},
                    qualifiers={"operating_systems": item["operating_systems"]},
                    source_class="public-source-derived",
                    visibility="public",
                    release_scope="public-ga",
                    repository="warpdotdev/warp",
                    path=item["path"],
                    source_commit="warp123",
                    evidence_hash=item["evidence_hash"],
                    quote=item["quote"],
                    line_start=item["line_start"],
                    line_end=item["line_end"],
                ))

            inv_path = root / "inv.json"
            self.assertEqual(audit.main([
                "inventory", "--docs-repo", str(docs_repo),
                "--max-pages", "1", "--output", str(inv_path),
            ]), 0)
            inv = json.loads(inv_path.read_text())
            self.assertEqual(inv["extraction_plan"]["selected_pages"], ["src/content/docs/a.mdx"])
            self.assertEqual(len(inv["extraction_plan"]["backlog_pages"]), 3)

            auth_path = root / "authorities.json"
            auth_path.write_text(json.dumps({"authority_records": records}))
            claims_path = root / "claims.json"
            claims_path.write_text(json.dumps({
                "schema_version": 1,
                "processed_pages": ["src/content/docs/a.mdx"],
                "claims": [],
                "adjudicated_findings": [],
                "extraction_failures": [],
            }))
            cand_path = root / "candidates.json"

            # 1. Prepass run with both warpdotdev/docs and warpdotdev/warp registered
            self.assertEqual(audit.main([
                "run",
                "--claims", str(claims_path),
                "--inventory", str(inv_path),
                "--authorities", str(auth_path),
                "--repository-root", f"warpdotdev/docs={docs_repo}",
                "--repository-root", f"warpdotdev/warp={warp_repo}",
                "--state-dir", str(root / "state"),
                "--candidate-output", str(cand_path),
                "--artifact-json", str(root / "prepass.json"),
                "--artifact-markdown", str(root / "prepass.md"),
                "--source-commit", "abc123",
                "--no-state-write",
            ]), 0)
            cands = json.loads(cand_path.read_text())["candidates"]
            topics = {c["left"]["topic"] for c in cands}
            self.assertEqual(topics, {"settings-default", "slash-command", "keyboard-shortcut"})
            self.assertTrue(all(c["exact_typed_mismatch"] for c in cands))
            self.assertTrue(all(c["deterministic_source_check"] for c in cands))
            # Verify source quotes are real file excerpts, not fabricated line 1-1 placeholders
            for c in cands:
                self.assertGreater(c["left"]["source"]["line_start"], 1)
                self.assertNotIn(" = ", c["left"]["quote"])

            # 2. Adjudicate all 3 source-backed candidates and persist state
            adjudications = []
            for c in cands:
                adjudications.append({
                    "candidate_id": c["candidate_id"],
                    "title": f"Source mismatch: {c['left']['topic']}",
                    "severity": "high",
                    "confidence": "high",
                    "verdict": "contradiction",
                    "rationale": "Public source contradicts public docs.",
                    "rationale_class": "verified-context",
                    "canonical_source": "public-source-derived",
                    "authority_reason": "Public client source is authoritative.",
                    "suggested_resolution": "Update docs to match public client source.",
                    "suggested_resolution_class": "align-prose",
                    "claim_ids": sorted([c["left"]["claim_id"], c["right"]["claim_id"]]),
                    "scope_quotes": [
                        {"source": c["left"]["source"], "quote": c["left"]["quote"]},
                        {"source": c["right"]["source"], "quote": c["right"]["quote"]},
                    ],
                    "qualifier_status": "complete",
                    "context_complete": True,
                })
            claims_path.write_text(json.dumps({
                "schema_version": 1,
                "processed_pages": ["src/content/docs/a.mdx"],
                "claims": [],
                "adjudicated_findings": adjudications,
                "extraction_failures": [],
            }))
            state_dir = root / "state"
            self.assertEqual(audit.main([
                "run",
                "--claims", str(claims_path),
                "--inventory", str(inv_path),
                "--authorities", str(auth_path),
                "--repository-root", f"warpdotdev/docs={docs_repo}",
                "--repository-root", f"warpdotdev/warp={warp_repo}",
                "--state-dir", str(state_dir),
                "--candidate-output", str(cand_path),
                "--artifact-json", str(root / "art.json"),
                "--artifact-markdown", str(root / "art.md"),
                "--source-commit", "abc123",
            ]), 0)
            self.assertEqual(audit.main(["validate-state", "--state-dir", str(state_dir)]), 0)
            saved_findings = json.loads((state_dir / "findings.json").read_text())["findings"]
            self.assertEqual(len(saved_findings), 3)
            self.assertEqual({f["topic"] for f in saved_findings.values()}, {"settings-default", "slash-command", "keyboard-shortcut"})

    def test_api_parameter_authority_matches_normalized_claim(self):
        auth = audit.authority_record(
            topic="api-parameter",
            entity="GET /agent/runs:name",
            predicate="query-parameter",
            value={"type": "parameter", "normalized": "name"},
            qualifiers={"release_statuses": ["ga"]},
            source_class="released-openapi",
            visibility="public",
            release_scope="released-public-openapi",
            repository="warpdotdev/docs",
            path="developers/agent-api-openapi.yaml",
            source_commit="abc123",
            evidence_hash="h-api",
        )
        left_claim = audit.normalize_claim(claim(
            path="api.mdx",
            topic="api-parameter",
            entity="GET /agent/runs:name",
            predicate="query-parameter",
            value="name",
            value_type="parameter",
            qualifiers={"release_statuses": ["ga"]},
            quote="Use name on GET /agent/runs.",
            source_class="released-openapi",
        ))
        right_claim = audit.normalize_claim(claim(
            path="guide.mdx",
            topic="api-parameter",
            entity="GET /agent/runs:name",
            predicate="query-parameter",
            value="config_name",
            value_type="parameter",
            qualifiers={"release_statuses": ["ga"]},
            quote="Filter by config_name.",
            source_class="docs-prose",
        ))
        candidate = {"left": left_claim, "right": right_claim}
        matched = audit.matching_authorities(candidate, [auth])
        self.assertEqual(len(matched), 1)
        self.assertEqual(matched[0]["entity"], "get-/agent/runs:name")

    def test_new_authority_parsers(self):
        with tempfile.TemporaryDirectory() as directory:
            warp_repo = Path(directory) / "warp"
            settings_dir = warp_repo / "app/src/settings"
            settings_dir.mkdir(parents=True)
            (settings_dir / "privacy.rs").write_text(
                'define_settings_group!(G, settings: [\n'
                '  flag: Flag {\n'
                '    type: bool,\n'
                '    default: true,\n'
                '    private: false,\n'
                '    toml_path: "agents.cloud_conversation_storage_enabled",\n'
                '  },\n'
                '  secret: Secret {\n'
                '    type: bool,\n'
                '    default: false,\n'
                '    private: true,\n'
                '    toml_path: "internal.secret",\n'
                '  },\n'
                ']);\n'
            )
            defaults = audit.parse_settings_defaults(warp_repo)
            self.assertEqual(len(defaults), 1)
            self.assertEqual(defaults[0]["toml_path"], "agents.cloud_conversation_storage_enabled")
            self.assertEqual(defaults[0]["value"], {"type": "boolean", "normalized": True})

            sc_dir = warp_repo / "app/src/search/slash_command_menu/static_commands"
            sc_dir.mkdir(parents=True)
            (sc_dir / "commands.rs").write_text(
                'pub const FORK_FROM: StaticCommand = StaticCommand {\n'
                '    name: "/fork-from",\n'
                '};\n'
            )
            (sc_dir / "bindings.rs").write_text(
                'match name {\n'
                '    "/conversations" => DefaultSlashCommandBinding::PerPlatform(PerPlatformKeystroke {\n'
                '        mac: "cmd-y",\n'
                '        linux_and_windows: "ctrl-shift-Y",\n'
                '    }),\n'
                '}\n'
            )
            cmds, shortcuts = audit.parse_static_slash_commands(warp_repo)
            self.assertEqual([c["name"] for c in cmds], ["/fork-from"])
            self.assertEqual(len(shortcuts), 2)
            self.assertEqual(shortcuts[1]["keystroke"], "ctrl-shift-Y")
            self.assertEqual(shortcuts[1]["operating_systems"], ["windows", "linux"])

            openapi_yaml = (
                "openapi: 3.0.3\n"
                "paths:\n"
                "  /agent/runs:\n"
                "    get:\n"
                "      parameters:\n"
                "        - name: name\n"
                "          in: query\n"
                "        - name: runId\n"
                "          in: path\n"
            )
            params = audit.parse_openapi_query_parameters(openapi_yaml)
            self.assertEqual(len(params), 1)
            self.assertEqual(
                {key: params[0][key] for key in ("method", "path", "name")},
                {"method": "GET", "path": "/agent/runs", "name": "name"},
            )
            self.assertEqual(params[0]["line_start"], 6)
            self.assertEqual(params[0]["line_end"], 7)
            self.assertEqual(
                params[0]["quote"],
                "\n".join(openapi_yaml.splitlines()[5:7]),
            )


class PreflightSyncTests(unittest.TestCase):
    def test_sync_authorities_rejects_clean_ahead_only_default_branch(self):
        with tempfile.TemporaryDirectory() as directory:
            _, clone = self._create_remote_and_clone(Path(directory), "warp", "main")
            (clone / "local.txt").write_text("unpublished\n")
            self._git(clone, "add", "local.txt")
            self._git(clone, "commit", "-m", "unpublished authority change")
            local_head = self._git(clone, "rev-parse", "HEAD")
            self.assertEqual(self._git(clone, "status", "--porcelain"), "")
            with self.assertRaisesRegex(audit.AuditError, "does not match origin/main"):
                audit.sync_read_only_repo(clone)
            self.assertEqual(self._git(clone, "rev-parse", "HEAD"), local_head)
            self.assertEqual(
                self._git(clone, "rev-list", "--count", "origin/main..HEAD"), "1",
            )

    def _git(self, repo: Path, *args: str) -> str:
        result = subprocess.run(
            ["git", "-C", str(repo), *args],
            check=True,
            capture_output=True,
            text=True,
        )
        return result.stdout.strip()

    def _create_remote_and_clone(self, root: Path, name: str, branch: str) -> tuple[Path, Path]:
        remote = root / f"{name}.git"
        work = root / f"{name}-work"
        clone = root / name
        subprocess.run(["git", "init", "--bare", "-b", branch, str(remote)], check=True, capture_output=True)
        subprocess.run(["git", "clone", str(remote), str(work)], check=True, capture_output=True)
        self._git(work, "config", "user.name", "Test")
        self._git(work, "config", "user.email", "test@example.com")
        (work / "README.md").write_text(f"{name} v1\n")
        self._git(work, "add", "README.md")
        self._git(work, "commit", "-m", "initial")
        self._git(work, "push", "-u", "origin", branch)
        subprocess.run(["git", "clone", str(remote), str(clone)], check=True, capture_output=True)
        self._git(clone, "config", "user.name", "Test")
        self._git(clone, "config", "user.email", "test@example.com")
        return work, clone

    def _push_commit(self, work: Path, branch: str, filename: str, content: str) -> str:
        (work / filename).write_text(content)
        self._git(work, "add", filename)
        self._git(work, "commit", "-m", f"update {filename}")
        self._git(work, "push", "origin", branch)
        return self._git(work, "rev-parse", "HEAD")

    def test_preflight_sync_sources_fast_forwards_stale_checkouts(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            docs_work, docs = self._create_remote_and_clone(root, "docs", "main")
            warp_work, warp = self._create_remote_and_clone(root, "warp", "master")
            server_work, server = self._create_remote_and_clone(root, "warp-server", "develop")
            old_warp = self._git(warp, "rev-parse", "HEAD")
            new_docs = self._push_commit(docs_work, "main", "README.md", "docs v2\n")
            new_warp = self._push_commit(warp_work, "master", "README.md", "warp v2\n")
            new_server = self._push_commit(server_work, "develop", "README.md", "server v2\n")
            output = root / "preflight.json"
            self.assertEqual(audit.main([
                "preflight",
                "--docs-repo", str(docs),
                "--warp-repo", str(warp),
                "--warp-server", str(server),
                "--sync-sources",
                "--output", str(output),
            ]), 0)
            payload = json.loads(output.read_text())["repositories"]
            self.assertEqual(payload["docs"]["commit"], new_docs)
            self.assertEqual(payload["warp"]["commit"], new_warp)
            self.assertEqual(payload["warp"]["previous_commit"], old_warp)
            self.assertTrue(payload["warp"]["synced"])
            self.assertTrue(payload["warp"]["up_to_date"])
            self.assertEqual(payload["warp_server"]["commit"], new_server)
            self.assertEqual(payload["warp_server"]["default_branch"], "develop")

            self.assertEqual(audit.main([
                "preflight",
                "--docs-repo", str(docs),
                "--warp-repo", str(warp),
                "--warp-server", str(server),
                "--sync-sources",
                "--output", str(output),
            ]), 0)
            second = json.loads(output.read_text())["repositories"]
            self.assertFalse(second["warp"]["synced"])
            self.assertTrue(second["warp"]["up_to_date"])

    def test_preflight_sync_sources_rejects_dirty_non_default_and_diverged(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            _, docs = self._create_remote_and_clone(root, "docs", "main")
            warp_work, warp = self._create_remote_and_clone(root, "warp", "master")
            _, server = self._create_remote_and_clone(root, "warp-server", "develop")
            output = root / "preflight.json"

            (warp / "dirty.txt").write_text("uncommitted\n")
            self.assertEqual(audit.main([
                "preflight", "--docs-repo", str(docs), "--warp-repo", str(warp),
                "--warp-server", str(server), "--sync-sources", "--output", str(output),
            ]), 2)
            (warp / "dirty.txt").unlink()

            self._git(warp, "checkout", "-b", "feature/test")
            self.assertEqual(audit.main([
                "preflight", "--docs-repo", str(docs), "--warp-repo", str(warp),
                "--warp-server", str(server), "--sync-sources", "--output", str(output),
            ]), 2)
            self._git(warp, "checkout", "master")

            self._push_commit(warp_work, "master", "remote.txt", "remote\n")
            (warp / "local.txt").write_text("local\n")
            self._git(warp, "add", "local.txt")
            self._git(warp, "commit", "-m", "diverged local commit")
            self.assertEqual(audit.main([
                "preflight", "--docs-repo", str(docs), "--warp-repo", str(warp),
                "--warp-server", str(server), "--sync-sources", "--output", str(output),
            ]), 2)


class BatchExtractionAndThroughputTests(unittest.TestCase):
    def test_inventory_excludes_open_source_licenses(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            licenses = root / "support-and-community/community/open-source-licenses.mdx"
            licenses.parent.mkdir(parents=True)
            licenses.write_text("# Open Source Licenses\nMIT License 2026 default\n")
            (root / "guide.mdx").write_text("# Guide\nBuild supports 10 files.\n")
            default_rules = audit.load_json(audit.DEFAULT_AUTHORITY_RULES)
            inventory = audit.inventory_pages(root, default_rules)
            self.assertEqual(set(inventory["pages"]), {"guide.mdx"})

    def test_inventory_command_prioritizes_previous_backlog_pages(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            docs_repo = root / "docs"
            content_root = docs_repo / "src/content/docs"
            content_root.mkdir(parents=True)
            subprocess.run(["git", "init", "-b", "main", str(docs_repo)], check=True, capture_output=True)
            subprocess.run(["git", "-C", str(docs_repo), "config", "user.name", "Test"], check=True)
            subprocess.run(["git", "-C", str(docs_repo), "config", "user.email", "t@example.com"], check=True)
            (content_root / "a.mdx").write_text("# A\nBuild supports 10 files.\n")
            (content_root / "z.mdx").write_text("# Z\nBuild supports 20 files.\n")
            subprocess.run(["git", "-C", str(docs_repo), "add", "."], check=True)
            subprocess.run(["git", "-C", str(docs_repo), "commit", "-m", "init"], check=True, capture_output=True)
            prior_manifest = root / "prior.json"
            prior_manifest.write_text(json.dumps({
                "extractor_version": audit.EXTRACTOR_VERSION,
                "model_contract_version": audit.MODEL_CONTRACT_VERSION,
                "pages": {},
                "backlog_pages": ["src/content/docs/z.mdx"],
            }))
            output = root / "inventory.json"
            self.assertEqual(audit.main([
                "inventory",
                "--docs-repo", str(docs_repo),
                "--previous-manifest", str(prior_manifest),
                "--max-pages", "1",
                "--output", str(output),
            ]), 0)
            plan = json.loads(output.read_text())["extraction_plan"]
            self.assertEqual(plan["selected_pages"], ["src/content/docs/z.mdx"])
            self.assertEqual(plan["backlog_pages"], ["src/content/docs/a.mdx"])

    def test_extract_batch_and_merge_claims_incremental_loop(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            docs_repo = root / "docs"
            content_root = docs_repo / "src/content/docs"
            content_root.mkdir(parents=True)
            subprocess.run(["git", "init", "-b", "main", str(docs_repo)], check=True, capture_output=True)
            subprocess.run(["git", "-C", str(docs_repo), "config", "user.name", "Test"], check=True)
            subprocess.run(["git", "-C", str(docs_repo), "config", "user.email", "t@example.com"], check=True)
            (content_root / "a.mdx").write_text("# A\nBuild supports 10 files.\n")
            (content_root / "b.mdx").write_text("# B\nBuild supports 20 files.\n")
            (content_root / "empty.mdx").write_text("# Overview\nWelcome to Warp.\n")
            subprocess.run(["git", "-C", str(docs_repo), "add", "."], check=True)
            subprocess.run(["git", "-C", str(docs_repo), "commit", "-m", "init"], check=True, capture_output=True)

            inventory_path = root / "inventory.json"
            self.assertEqual(audit.main([
                "inventory", "--docs-repo", str(docs_repo), "--output", str(inventory_path),
            ]), 0)

            packet_path = root / "batch1.json"
            claims_path = root / "claims.json"
            self.assertEqual(audit.main([
                "extract-batch",
                "--inventory", str(inventory_path),
                "--docs-repo", str(docs_repo),
                "--batch-pages", "1",
                "--output", str(packet_path),
            ]), 0)
            packet1 = json.loads(packet_path.read_text())
            self.assertEqual([p["path"] for p in packet1["batch_pages"]], ["src/content/docs/a.mdx"])
            self.assertEqual(packet1["zero_candidate_pages"], ["src/content/docs/empty.mdx"])
            self.assertEqual(
                packet1["batch_pages"][0]["candidate_sections"][0]["numbered_lines"],
                ["1|# A", "2|Build supports 10 files."],
            )

            batch1_claims = root / "batch1_claims.json"
            batch1_claims.write_text(json.dumps({
                "processed_pages": ["src/content/docs/a.mdx"],
                "claims": [claim(
                    path="src/content/docs/a.mdx",
                    quote="Build supports 10 files.",
                    line_start=2,
                    line_end=2,
                    entity="a",
                    value=10,
                )],
            }))
            self.assertEqual(audit.main([
                "merge-claims",
                "--batch", str(batch1_claims),
                "--inventory", str(inventory_path),
                "--include-zero-candidate-pages",
                "--repository-root", f"warpdotdev/docs={docs_repo}",
                "--output", str(claims_path),
            ]), 0)
            merged1 = json.loads(claims_path.read_text())
            self.assertEqual(
                merged1["processed_pages"],
                ["src/content/docs/a.mdx", "src/content/docs/empty.mdx"],
            )

            bad_batch = root / "bad_batch.json"
            bad_batch.write_text(json.dumps({
                "processed_pages": ["src/content/docs/b.mdx"],
                "claims": [claim(
                    path="src/content/docs/b.mdx",
                    quote="Nonexistent quote",
                    line_start=2,
                    line_end=2,
                    entity="b",
                    value=20,
                )],
            }))
            self.assertEqual(audit.main([
                "merge-claims",
                "--base", str(claims_path),
                "--batch", str(bad_batch),
                "--repository-root", f"warpdotdev/docs={docs_repo}",
                "--output", str(claims_path),
            ]), 2)
            self.assertEqual(json.loads(claims_path.read_text()), merged1)

            packet2_path = root / "batch2.json"
            self.assertEqual(audit.main([
                "extract-batch",
                "--inventory", str(inventory_path),
                "--docs-repo", str(docs_repo),
                "--claims", str(claims_path),
                "--batch-pages", "1",
                "--output", str(packet2_path),
            ]), 0)
            packet2 = json.loads(packet2_path.read_text())
            self.assertEqual([p["path"] for p in packet2["batch_pages"]], ["src/content/docs/b.mdx"])
            self.assertEqual(packet2["zero_candidate_pages"], [])

            batch2_claims = root / "batch2_claims.json"
            batch2_claims.write_text(json.dumps({
                "processed_pages": ["src/content/docs/b.mdx"],
                "claims": [claim(
                    path="src/content/docs/b.mdx",
                    quote="Build supports 20 files.",
                    line_start=2,
                    line_end=2,
                    entity="b",
                    value=20,
                )],
            }))
            self.assertEqual(audit.main([
                "merge-claims",
                "--base", str(claims_path),
                "--batch", str(batch2_claims),
                "--inventory", str(inventory_path),
                "--repository-root", f"warpdotdev/docs={docs_repo}",
                "--output", str(claims_path),
            ]), 0)
            merged2 = json.loads(claims_path.read_text())
            self.assertEqual(
                merged2["processed_pages"],
                ["src/content/docs/a.mdx", "src/content/docs/b.mdx", "src/content/docs/empty.mdx"],
            )
            self.assertEqual(len(merged2["claims"]), 2)

    def test_run_defer_unprocessed_preserves_deferred_state_and_forces_partial(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            docs_root = root / "docs"
            state = root / "state"
            c_a = write_claim_page(docs_root, "a.mdx", "A supports 10 files.", entity="a", value=10)
            write_claim_page(docs_root, "b.mdx", "B supports 20 files.", entity="b", value=20)
            inventory = audit.inventory_pages(docs_root, RULES)
            inventory["extraction_plan"] = {
                "selected_pages": ["a.mdx", "b.mdx"],
                "backlog_pages": [],
                "selected_characters": 100,
                "coverage": "complete",
                "max_pages": 80,
                "max_characters": 750000,
            }
            inventory_path = root / "inventory.json"
            inventory_path.write_text(json.dumps(inventory))
            claims_path = root / "claims.json"
            claims_path.write_text(json.dumps({"claims": [c_a], "processed_pages": ["a.mdx"]}))

            strict_args = run_args(
                docs_root, claims_path, state_dir=state, inventory=inventory_path, output_root=root,
            )
            with self.assertRaises(audit.AuditError):
                audit.run_pipeline(strict_args)

            empty_claims_path = root / "empty_claims.json"
            empty_claims_path.write_text(json.dumps({"claims": [], "processed_pages": []}))
            empty_defer_args = run_args(
                docs_root, empty_claims_path, state_dir=state, inventory=inventory_path, output_root=root,
            )
            empty_defer_args.defer_unprocessed = True
            with self.assertRaises(audit.AuditError):
                audit.run_pipeline(empty_defer_args)

            defer_args = run_args(
                docs_root, claims_path, state_dir=state, inventory=inventory_path, output_root=root,
            )
            defer_args.defer_unprocessed = True
            audit.run_pipeline(defer_args)
            manifest = json.loads((state / "manifest.json").read_text())
            artifact = json.loads((root / "artifact.json").read_text())
            self.assertEqual(artifact["coverage"], "partial")
            self.assertEqual(manifest["coverage"], "partial")
            self.assertEqual(manifest["backlog_pages"], ["b.mdx"])
            self.assertIn("a.mdx", manifest["pages"])
            self.assertNotIn("b.mdx", manifest["pages"])
            self.assertEqual(artifact["report_context"]["pages_extracted"], 1)


class AutoFixPlannerTests(unittest.TestCase):
    def setUp(self):
        self.rules = audit.load_json(audit.DEFAULT_AUTHORITY_RULES)

    def make_finding(
        self,
        finding_id: str,
        *,
        category: str = "settings-default",
        topic: str | None = None,
        severity: str = "high",
        confidence: str = "high",
        verdict: str = "contradiction",
        status: str = "active",
        lifecycle: str = "new",
        reopened: bool = False,
        requires_human_review: bool = False,
        canonical_source: object = None,
        auth_source_class: str = "public-source-derived",
        auth_repo: str = "warpdotdev/warp",
        auth_path: str = "app/src/settings/ai.rs",
        doc_source_class: str = "docs-prose",
        doc_repo: str = "warpdotdev/docs",
        doc_path: str = "src/content/docs/terminal/settings/all-settings.mdx",
        title: str | None = None,
    ) -> dict:
        topic_val = topic or category
        auth_claim = claim(
            path=auth_path,
            topic=topic_val,
            entity=f"entity-{finding_id}",
            predicate="default",
            value=False,
            value_type="boolean",
            source_class=auth_source_class,
        )
        auth_claim["source"]["repository"] = auth_repo
        doc_claim = claim(
            path=doc_path,
            topic=topic_val,
            entity=f"entity-{finding_id}",
            predicate="default",
            value=True,
            value_type="boolean",
            source_class=doc_source_class,
        )
        doc_claim["source"]["repository"] = doc_repo
        return {
            "finding_id": finding_id,
            "title": title or f"Finding {finding_id}",
            "category": category,
            "topic": topic_val,
            "severity": severity,
            "confidence": confidence,
            "verdict": verdict,
            "status": status,
            "lifecycle": lifecycle,
            "reopened": reopened,
            "requires_human_review": requires_human_review,
            "canonical_source": auth_source_class if canonical_source is None else canonical_source,
            "authority_reason": "Public authority outranks docs prose.",
            "suggested_resolution": "Update docs to match public authority.",
            "claims": [auth_claim, doc_claim],
        }

    def test_eligibility_accepts_authority_backed_categories_and_carried_forward(self):
        cases = [
            ("f-settings", "settings-default", "public-source-derived", "warpdotdev/warp", "app/src/settings/ai.rs", "new"),
            ("f-slash", "slash-command", "public-source-derived", "warpdotdev/warp", "app/src/search/commands.rs", "existing"),
            ("f-cli", "cli", "generated-visible-help", "warpdotdev/warp", "crates/cli/help.txt", "existing"),
            ("f-api", "api", "released-openapi", "warpdotdev/docs", "developers/agent-api-openapi.yaml", "changed"),
            ("f-term", "terminology", "terminology-glossary", "warpdotdev/docs", ".agents/references/terminology.md", "existing"),
            ("f-behavior", "product-behavior", "public-source-derived", "warpdotdev/warp", "app/src/input.rs", "new"),
        ]
        findings = {
            fid: self.make_finding(
                fid,
                category=cat,
                auth_source_class=src_cls,
                auth_repo=repo,
                auth_path=path,
                lifecycle=lc,
                doc_path=f"src/content/docs/{fid}.mdx",
            )
            for fid, cat, src_cls, repo, path, lc in cases
        }
        plan = audit.plan_auto_fixes(
            findings, self.rules, [], "2026-12-09", [],
        )
        self.assertEqual(len(plan["selected_findings"]), len(cases))
        self.assertEqual({item["finding_id"] for item in plan["selected_findings"]}, {c[0] for c in cases})
        self.assertEqual(plan["skipped_ineligible"], [])
        self.assertEqual(plan["branch_name"], "factory/docs-consistency-fixes-2026-12-09")

    def test_exclusions_reject_policy_categories_low_confidence_and_doc_vs_doc(self):
        findings = {
            "f-security": self.make_finding("f-security", category="security"),
            "f-privacy": self.make_finding("f-privacy", category="privacy"),
            "f-billing": self.make_finding("f-billing", category="billing"),
            "f-billing-policy": self.make_finding("f-billing-policy", category="billing-policy"),
            "f-permissions": self.make_finding("f-permissions", category="permissions"),
            "f-compliance": self.make_finding("f-compliance", category="product-behavior", topic="compliance-scope"),
            "f-human": self.make_finding("f-human", requires_human_review=True),
            "f-med": self.make_finding("f-med", confidence="medium"),
            "f-low": self.make_finding("f-low", confidence="low"),
            "f-dup": self.make_finding("f-dup", verdict="duplicate-canonical"),
            "f-gap": self.make_finding("f-gap", verdict="gap"),
            "f-prose-tie": self.make_finding(
                "f-prose-tie",
                category="product-behavior",
                auth_source_class="docs-prose",
                auth_repo="warpdotdev/docs",
                auth_path="src/content/docs/other.mdx",
                doc_source_class="docs-prose",
            ),
            "f-no-canonical": self.make_finding("f-no-canonical", canonical_source="human-review"),
            "f-resolved": self.make_finding("f-resolved", status="resolved"),
            "f-private": self.make_finding("f-private", auth_repo="warpdotdev/warp-server", auth_path="billing/config/t.yaml"),
        }
        custom_rules = copy.deepcopy(self.rules)
        custom_rules["categories"]["custom-disabled"] = {
            "precedence": ["public-source-derived", "docs-prose"],
            "automated_resolution": False,
        }
        findings["f-disabled"] = self.make_finding("f-disabled", category="custom-disabled")

        plan = audit.plan_auto_fixes(findings, custom_rules, [], "2026-12-09", [])
        self.assertEqual(plan["selected_findings"], [])
        reasons = {item["finding_id"]: item["reason"] for item in plan["skipped_ineligible"]}
        for fid in ("f-security", "f-privacy", "f-billing", "f-billing-policy", "f-permissions", "f-compliance", "f-human"):
            self.assertEqual(reasons[fid], "human_review_category")
        self.assertEqual(reasons["f-disabled"], "automated_resolution_disabled")
        self.assertEqual(reasons["f-med"], "confidence_not_high")
        self.assertEqual(reasons["f-low"], "confidence_not_high")
        self.assertEqual(reasons["f-dup"], "verdict_not_fixable")
        self.assertEqual(reasons["f-gap"], "verdict_not_fixable")
        self.assertEqual(reasons["f-prose-tie"], "no_clear_public_authority")
        self.assertEqual(reasons["f-no-canonical"], "no_clear_public_authority")
        self.assertEqual(reasons["f-private"], "private_reference")
        self.assertNotIn("f-resolved", reasons)

    def test_doc_vs_doc_contradiction_with_clear_canonical_source_is_eligible(self):
        findings = {
            "f-doc-clear": self.make_finding(
                "f-doc-clear",
                category="product-behavior",
                auth_source_class="docs-prose",
                auth_repo="warpdotdev/docs",
                auth_path="src/content/docs/factories/guides/structuring-your-factory.mdx",
                doc_source_class="docs-prose",
                doc_path="src/content/docs/factories/guides/web-application-factory.mdx",
                canonical_source="src/content/docs/factories/guides/structuring-your-factory.mdx",
            ),
            "f-doc-tie-policy": self.make_finding(
                "f-doc-tie-policy",
                category="plan-gating",
                auth_source_class="docs-prose",
                auth_repo="warpdotdev/docs",
                auth_path="src/content/docs/a.mdx",
                doc_source_class="docs-prose",
                doc_path="src/content/docs/b.mdx",
                canonical_source="src/content/docs/a.mdx",
            ),
            "f-doc-ambiguous": self.make_finding(
                "f-doc-ambiguous",
                category="product-behavior",
                auth_source_class="docs-prose",
                auth_repo="warpdotdev/docs",
                auth_path="src/content/docs/c.mdx",
                doc_source_class="docs-prose",
                doc_path="src/content/docs/d.mdx",
                canonical_source="docs-prose",
            ),
            "f-generated-tie": self.make_finding(
                "f-generated-tie",
                category="api",
                auth_source_class="generated-reference",
                auth_repo="warpdotdev/docs",
                auth_path="src/content/docs/api/a.mdx",
                doc_source_class="generated-reference",
                doc_path="src/content/docs/api/b.mdx",
                canonical_source="src/content/docs/api/a.mdx",
            ),
            "f-prose-stale-tie": self.make_finding(
                "f-prose-stale-tie",
                category="product-behavior",
                verdict="stale",
                auth_source_class="docs-prose",
                auth_repo="warpdotdev/docs",
                auth_path="src/content/docs/e.mdx",
                doc_source_class="docs-prose",
                doc_path="src/content/docs/f.mdx",
                canonical_source="src/content/docs/e.mdx",
            ),
        }
        # Ambiguous higher-rank selector matching two highest-rank claims must be rejected.
        f_multi_auth = self.make_finding(
            "f-multi-auth-ambiguous",
            category="settings-default",
            auth_source_class="public-source-derived",
            auth_repo="warpdotdev/warp",
            auth_path="app/src/settings/a.rs",
            doc_path="src/content/docs/g.mdx",
            canonical_source="public-source-derived",
        )
        second_auth = copy.deepcopy(f_multi_auth["claims"][0])
        second_auth["claim_id"] = "sha256:" + "9" * 64
        second_auth["source"]["path"] = "app/src/settings/b.rs"
        f_multi_auth["claims"].insert(1, second_auth)
        findings["f-multi-auth-ambiguous"] = f_multi_auth

        plan = audit.plan_auto_fixes(findings, self.rules, [], "2026-12-28", [])
        self.assertEqual(
            [item["finding_id"] for item in plan["selected_findings"]],
            ["f-doc-clear"],
        )
        self.assertEqual(
            plan["selected_findings"][0]["target_files"],
            ["src/content/docs/factories/guides/web-application-factory.mdx"],
        )
        reasons = {item["finding_id"]: item["reason"] for item in plan["skipped_ineligible"]}
        for fid in (
            "f-doc-tie-policy",
            "f-doc-ambiguous",
            "f-generated-tie",
            "f-prose-stale-tie",
            "f-multi-auth-ambiguous",
        ):
            self.assertEqual(reasons[fid], "no_clear_public_authority")

    def test_deduplication_ignores_state_pr_and_skips_covered_findings_and_files(self):
        findings = {
            "f-in-body": self.make_finding("f-in-body", doc_path="src/content/docs/a.mdx"),
            "f-file-overlap": self.make_finding("f-file-overlap", doc_path="src/content/docs/b.mdx"),
            "f-in-state-only": self.make_finding("f-in-state-only", doc_path="src/content/docs/c.mdx"),
            "f-other-pr-file": self.make_finding("f-other-pr-file", doc_path="src/content/docs/d.mdx"),
        }
        open_prs = [
            {
                "headRefName": audit.STATE_BRANCH,
                "url": "https://github.com/warpdotdev/docs/pull/876",
                "body": "Contains f-in-state-only in state PR",
                "files": [{"path": "src/content/docs/c.mdx"}],
            },
            {
                "headRefName": "factory/docs-consistency-fixes-2026-12-07",
                "url": "https://github.com/warpdotdev/docs/pull/1199",
                "body": "Fixes f-in-body",
                "files": [{"path": "src/content/docs/b.mdx"}],
            },
            {
                "headRefName": "docs/unrelated-pr",
                "url": "https://github.com/warpdotdev/docs/pull/1200",
                "body": "Unrelated docs PR",
                "files": [{"path": "src/content/docs/d.mdx"}],
            },
        ]
        plan = audit.plan_auto_fixes(findings, self.rules, open_prs, "2026-12-09", [])
        self.assertEqual(
            [item["finding_id"] for item in plan["selected_findings"]],
            ["f-in-state-only", "f-other-pr-file"],
        )
        skipped = {item["finding_id"]: item for item in plan["skipped_open_pr"]}
        self.assertEqual(skipped["f-in-body"]["reason"], "finding_id_in_open_pr")
        self.assertEqual(skipped["f-file-overlap"]["reason"], "target_file_in_open_fix_pr")
        self.assertEqual(skipped["f-file-overlap"]["overlapping_files"], ["src/content/docs/b.mdx"])

    def test_cap_priority_ordering_and_branch_collision_suffix(self):
        findings = {}
        # 12 eligible findings across distinct files to test 10-finding cap and priority ordering.
        specs = [
            ("f-low-new", "low", "new", False),
            ("f-med-existing", "medium", "existing", False),
            ("f-high-existing", "high", "existing", False),
            ("f-high-changed", "high", "changed", False),
            ("f-high-reopened", "high", "changed", True),
            ("f-high-new-b", "high", "new", False),
            ("f-high-new-a", "high", "new", False),
            ("f-med-new", "medium", "new", False),
            ("f-med-reopened", "medium", "changed", True),
            ("f-med-changed", "medium", "changed", False),
            ("f-low-changed", "low", "changed", False),
            ("f-low-existing", "low", "existing", False),
        ]
        for idx, (fid, sev, lc, reopened) in enumerate(specs):
            findings[fid] = self.make_finding(
                fid,
                severity=sev,
                lifecycle=lc,
                reopened=reopened,
                doc_path=f"src/content/docs/page-{idx}.mdx",
            )
        plan = audit.plan_auto_fixes(
            findings,
            self.rules,
            [],
            "2026-12-09",
            [
                "factory/docs-consistency-fixes-2026-12-09",
                "refs/heads/factory/docs-consistency-fixes-2026-12-09-2",
            ],
            max_findings=10,
            max_files=10,
        )
        selected_ids = [item["finding_id"] for item in plan["selected_findings"]]
        self.assertEqual(selected_ids, [
            "f-high-new-a",
            "f-high-new-b",
            "f-high-reopened",
            "f-high-changed",
            "f-high-existing",
            "f-med-new",
            "f-med-reopened",
            "f-med-changed",
            "f-med-existing",
            "f-low-new",
        ])
        self.assertEqual(
            [item["finding_id"] for item in plan["deferred_by_cap"]],
            ["f-low-changed", "f-low-existing"],
        )
        self.assertEqual(plan["branch_name"], "factory/docs-consistency-fixes-2026-12-09-3")

        # Also test max_files cap when fewer than max_findings are selected.
        plan_file_cap = audit.plan_auto_fixes(
            findings, self.rules, [], "2026-12-09", [], max_findings=10, max_files=2,
        )
        self.assertEqual(len(plan_file_cap["selected_findings"]), 2)
        self.assertEqual(len(plan_file_cap["target_files"]), 2)
        self.assertEqual(len(plan_file_cap["deferred_by_cap"]), 10)

    def test_plan_fixes_cli_subcommand(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            state_dir = root / "state"
            state_dir.mkdir()
            f1 = self.make_finding("f-cli-1")
            audit.write_json(state_dir / "findings.json", {"findings": {"f-cli-1": f1}})
            open_prs_path = root / "open_prs.json"
            audit.write_json(open_prs_path, [])
            branches_path = root / "branches.json"
            audit.write_json(branches_path, ["factory/docs-consistency-fixes-2026-12-09"])
            output_path = root / "plan.json"
            rc = audit.main([
                "plan-fixes",
                "--state-dir", str(state_dir),
                "--open-prs", str(open_prs_path),
                "--business-date", "2026-12-09",
                "--existing-branches", str(branches_path),
                "--output", str(output_path),
            ])
            self.assertEqual(rc, 0)
            plan = json.loads(output_path.read_text())
            self.assertEqual([item["finding_id"] for item in plan["selected_findings"]], ["f-cli-1"])
            self.assertEqual(plan["branch_name"], "factory/docs-consistency-fixes-2026-12-09-2")

    def test_canonical_source_must_match_participating_authoritative_claim(self):
        findings = {
            "f-unrelated": self.make_finding(
                "f-unrelated", canonical_source="src/content/docs/unrelated.mdx",
            ),
            "f-losing-path": self.make_finding(
                "f-losing-path", canonical_source="src/content/docs/terminal/settings/all-settings.mdx",
            ),
            "f-losing-class": self.make_finding(
                "f-losing-class", canonical_source="docs-prose",
            ),
            "f-dict-mismatch": self.make_finding(
                "f-dict-mismatch",
                canonical_source={"repository": "warpdotdev/warp", "path": "app/src/settings/other.rs"},
            ),
            "f-dict-repo-only": self.make_finding(
                "f-dict-repo-only",
                canonical_source={"repository": "warpdotdev/warp"},
            ),
            "f-auth-path": self.make_finding(
                "f-auth-path",
                canonical_source="app/src/settings/ai.rs",
                doc_path="src/content/docs/p1.mdx",
            ),
            "f-auth-repo-path": self.make_finding(
                "f-auth-repo-path",
                canonical_source="warpdotdev/warp:app/src/settings/ai.rs",
                doc_path="src/content/docs/p2.mdx",
            ),
            "f-auth-dict": self.make_finding(
                "f-auth-dict",
                canonical_source={"repository": "warpdotdev/warp", "path": "app/src/settings/ai.rs"},
                doc_path="src/content/docs/p3.mdx",
            ),
        }
        plan = audit.plan_auto_fixes(findings, self.rules, [], "2026-12-09", [])
        self.assertEqual(
            sorted(item["finding_id"] for item in plan["selected_findings"]),
            ["f-auth-dict", "f-auth-path", "f-auth-repo-path"],
        )
        reasons = {item["finding_id"]: item["reason"] for item in plan["skipped_ineligible"]}
        for fid in ("f-unrelated", "f-losing-path", "f-losing-class", "f-dict-mismatch", "f-dict-repo-only"):
            self.assertEqual(reasons[fid], "no_clear_public_authority")

    def test_requires_human_review_preserved_end_to_end_from_pipeline_to_plan_fixes(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            docs_repo = root / "docs"
            warp_repo = root / "warp"
            (docs_repo / "src/content/docs").mkdir(parents=True)
            (warp_repo / "app/src/settings").mkdir(parents=True)
            doc_file = docs_repo / "src/content/docs/all-settings.mdx"
            doc_file.write_text("# Settings\n\n* `ai_auto_detection_enabled` Default: `true`.\n")
            warp_file = warp_repo / "app/src/settings/ai.rs"
            warp_file.write_text(
                'define_settings_group!(AISettings, settings: [\n'
                '  ai_autodetection_enabled_internal: AIAutoDetectionEnabled {\n'
                '    type: bool,\n'
                '    default: false,\n'
                '    private: false,\n'
                '    toml_path: "agents.warp_agent.input.ai_auto_detection_enabled",\n'
                '  },\n'
                ']);\n'
            )
            auth_claim = claim(
                path="app/src/settings/ai.rs",
                topic="settings-default",
                entity="agents.warp_agent.input.ai_auto_detection_enabled",
                predicate="default-value",
                value=False,
                value_type="boolean",
                quote="default: false,",
                line_start=4,
                line_end=4,
                source_class="public-source-derived",
            )
            auth_claim["source"]["repository"] = "warpdotdev/warp"
            auth_claim["source"]["content_sha256"] = audit.sha256_text(warp_file.read_text())
            doc_claim = claim(
                path="src/content/docs/all-settings.mdx",
                topic="settings-default",
                entity="agents.warp_agent.input.ai_auto_detection_enabled",
                predicate="default-value",
                value=True,
                value_type="boolean",
                quote="* `ai_auto_detection_enabled` Default: `true`.",
                line_start=3,
                line_end=3,
                source_class="docs-prose",
            )
            doc_claim["source"]["content_sha256"] = audit.sha256_text(doc_file.read_text())

            claims_path = root / "claims.json"
            cand_path = root / "candidates.json"
            state_dir = root / "state"
            audit.write_json(claims_path, {"claims": [auth_claim, doc_claim]})
            self.assertEqual(audit.main([
                "run",
                "--claims", str(claims_path),
                "--repository-root", f"warpdotdev/docs={docs_repo}",
                "--repository-root", f"warpdotdev/warp={warp_repo}",
                "--state-dir", str(state_dir),
                "--candidate-output", str(cand_path),
                "--artifact-json", str(root / "prepass.json"),
                "--artifact-markdown", str(root / "prepass.md"),
                "--source-commit", "abc123",
                "--no-state-write",
            ]), 0)
            candidate = json.loads(cand_path.read_text())["candidates"][0]

            # Invalid non-boolean requires_human_review is rejected.
            bad_verification = verification_for(
                candidate, [candidate["left"], candidate["right"]],
            )
            bad_verification["requires_human_review"] = "yes"
            with self.assertRaises(audit.AuditError):
                audit.verified_finding_from_candidate(
                    candidate,
                    bad_verification,
                    {"warpdotdev/docs": docs_repo, "warpdotdev/warp": warp_repo},
                    "run-1",
                    "abc123",
                )

            # Valid requires_human_review: True persists into state and blocks plan-fixes.
            adjudication = verification_for(
                candidate, [candidate["left"], candidate["right"]],
            )
            adjudication["canonical_source"] = "public-source-derived"
            adjudication["requires_human_review"] = True
            audit.write_json(claims_path, {
                "claims": [auth_claim, doc_claim],
                "adjudicated_findings": [adjudication],
            })
            self.assertEqual(audit.main([
                "run",
                "--claims", str(claims_path),
                "--repository-root", f"warpdotdev/docs={docs_repo}",
                "--repository-root", f"warpdotdev/warp={warp_repo}",
                "--state-dir", str(state_dir),
                "--candidate-output", str(cand_path),
                "--artifact-json", str(root / "art.json"),
                "--artifact-markdown", str(root / "art.md"),
                "--source-commit", "abc123",
            ]), 0)
            self.assertEqual(audit.validate_state_tree(state_dir), [])
            plan_path = root / "plan.json"
            self.assertEqual(audit.main([
                "plan-fixes",
                "--state-dir", str(state_dir),
                "--business-date", "2026-12-09",
                "--output", str(plan_path),
            ]), 0)
            plan = json.loads(plan_path.read_text())
            self.assertEqual(plan["selected_findings"], [])
            self.assertEqual(len(plan["skipped_ineligible"]), 1)
            self.assertEqual(plan["skipped_ineligible"][0]["reason"], "human_review_category")


class NotificationAutoFixTests(unittest.TestCase):
    def _quiet_artifact(self):
        return {
            "coverage": "complete",
            "summary": {"new": 0, "changed": 0, "resolved": 0, "existing": 1, "active": 1},
            "report_context": {"pages_extracted": 5, "total_pages": 400},
            "lifecycle_changes": [],
        }

    def test_opened_fix_pr_posts_even_with_zero_lifecycle_changes(self):
        fix_summary = {
            "status": "opened",
            "pr_url": "https://github.com/warpdotdev/docs/pull/1250",
            "fixed_finding_ids": ["sha256:" + "1" * 64],
            "fixed_titles": ["ai_auto_detection_enabled default mismatch"],
            "skipped_open_pr_count": 1,
            "deferred_by_cap_count": 2,
            "failed_validation_count": 0,
            "error": None,
        }
        result = audit.render_notification(
            self._quiet_artifact(),
            run_url="https://example.test/run",
            state_pr_url="https://github.com/warpdotdev/docs/pull/876",
            fix_pr_url=fix_summary["pr_url"],
            fix_summary=fix_summary,
        )
        self.assertTrue(result["should_post"])
        self.assertEqual(result["reason"], "draft fix PR opened")
        msg = result["message"]
        self.assertIn("<https://github.com/warpdotdev/docs/pull/1250|Draft fix PR>", msg)
        self.assertIn("<https://github.com/warpdotdev/docs/pull/876|Audit history (state only, no docs fixes)>", msg)
        self.assertIn("ai_auto_detection_enabled default mismatch", msg)
        self.assertIn("1 skipped, open PR", msg)
        self.assertIn("2 deferred to next run", msg)

    def test_fixed_finding_updates_action_line(self):
        fid = "sha256:" + "b" * 64
        item = finding(claim(path="one.mdx"), claim(path="two.mdx", value=3000))
        item.update({
            "finding_id": fid,
            "lifecycle": "new",
            "title": "Settings default conflict",
            "rationale": "Default mismatch.",
            "suggested_resolution": "Update docs manually.",
        })
        artifact = {
            "coverage": "complete",
            "summary": {"new": 1, "changed": 0, "resolved": 0, "existing": 0, "active": 1},
            "report_context": {"pages_extracted": 2, "total_pages": 400},
            "lifecycle_changes": [item],
        }
        result = audit.render_notification(
            artifact,
            fix_pr_url="https://github.com/warpdotdev/docs/pull/1251",
            fix_summary={"status": "opened", "fixed_finding_ids": [fid], "fixed_titles": ["Settings default conflict"]},
        )
        self.assertIn("Draft fix PR opened", result["message"])
        self.assertNotIn("Update docs manually.", result["message"])

    def test_notification_keeps_action_untruncated_and_adds_action_needed_line(self):
        long_action = (
            "Qualify the repository checkout sentence in web-application-factory.mdx to explain "
            "that listed repositories are checked out by default in the factory-managed workspace "
            "unless marked deferred: true for on-demand checkout, and link to factory-as-code."
        )
        self.assertGreater(len(long_action), 200)
        fid1 = "sha256:" + "c" * 64
        item1 = finding(
            claim(path="src/content/docs/factories/guides/structuring-your-factory.mdx"),
            claim(path="src/content/docs/factories/guides/web-application-factory.mdx", value=3000),
        )
        item1.update({
            "finding_id": fid1,
            "lifecycle": "new",
            "title": "Repository checkout contradiction",
            "rationale": "One guide says every run checks out all listed repositories.",
            "suggested_resolution": long_action,
        })
        artifact_single = {
            "coverage": "complete",
            "summary": {"new": 1, "changed": 0, "resolved": 0, "existing": 0, "active": 1},
            "report_context": {"pages_extracted": 2, "total_pages": 400},
            "lifecycle_changes": [item1],
        }
        single_res = audit.render_notification(artifact_single)
        self.assertIn(long_action, single_res["message"])
        self.assertIn(f"*Action needed:* {long_action}", single_res["message"])
        self.assertNotIn("…", single_res["message"].split("*Action needed:*", 1)[1])

        fid2 = "sha256:" + "d" * 64
        item2 = copy.deepcopy(item1)
        item2.update({"finding_id": fid2, "title": "Second conflict"})
        artifact_multi = {
            "coverage": "complete",
            "summary": {"new": 2, "changed": 0, "resolved": 0, "existing": 0, "active": 2},
            "report_context": {"pages_extracted": 2, "total_pages": 400},
            "lifecycle_changes": [item1, item2],
        }
        multi_res = audit.render_notification(artifact_multi)
        self.assertIn("*Action needed:* Review the 2 unfixed findings above", multi_res["message"])

        opened_res = audit.render_notification(
            artifact_single,
            fix_pr_url="https://github.com/warpdotdev/docs/pull/1299",
            fix_summary={"status": "opened", "fixed_finding_ids": [fid1], "fixed_titles": ["Repository checkout contradiction"]},
        )
        self.assertIn(
            "*Action needed:* Review <https://github.com/warpdotdev/docs/pull/1299|Draft fix PR> and confirm the proposed docs edits.",
            opened_res["message"],
        )
        self.assertNotIn("merge", opened_res["message"].lower())

        opened_with_remaining = audit.render_notification(
            artifact_multi,
            fix_pr_url="https://github.com/warpdotdev/docs/pull/1299",
            fix_summary={"status": "opened", "fixed_finding_ids": [fid1], "fixed_titles": ["Repository checkout contradiction"]},
        )
        self.assertIn(
            "*Action needed:* Review <https://github.com/warpdotdev/docs/pull/1299|Draft fix PR> for the auto-fixed findings, and decide how to resolve the 1 remaining unfixed finding above.",
            opened_with_remaining["message"],
        )

        # Overflow (> 3 findings): directs human to shown items + audit history, distinguishing fixed vs unfixed.
        overflow_items = []
        for idx in range(4):
            ov = copy.deepcopy(item1)
            ov.update({"finding_id": f"sha256:{idx}" + "e" * 63, "title": f"Overflow finding {idx}", "severity": "high"})
            overflow_items.append(ov)
        artifact_overflow = {
            "coverage": "complete",
            "summary": {"new": 4, "changed": 0, "resolved": 0, "existing": 0, "active": 4},
            "report_context": {"pages_extracted": 4, "total_pages": 400},
            "lifecycle_changes": overflow_items,
        }
        overflow_res = audit.render_notification(artifact_overflow)
        self.assertIn("+1 more in audit history.", overflow_res["message"])
        self.assertIn(
            "*Action needed:* Review the 3 unfixed findings shown above and 1 more in audit history",
            overflow_res["message"],
        )

        mixed_overflow_res = audit.render_notification(
            artifact_overflow,
            fix_pr_url="https://github.com/warpdotdev/docs/pull/1300",
            fix_summary={
                "status": "opened",
                "fixed_finding_ids": [overflow_items[0]["finding_id"]],
                "fixed_titles": [overflow_items[0]["title"]],
            },
        )
        self.assertIn(
            "*Action needed:* Review <https://github.com/warpdotdev/docs/pull/1300|Draft fix PR> for the auto-fixed findings, and decide how to resolve the 3 remaining unfixed findings (2 shown above, 1 more in audit history).",
            mixed_overflow_res["message"],
        )

        resolved_item = copy.deepcopy(item1)
        resolved_item["lifecycle"] = "resolved"
        resolved_res = audit.render_notification({
            "coverage": "complete",
            "summary": {"new": 0, "changed": 0, "resolved": 1, "existing": 0, "active": 0},
            "report_context": {"pages_extracted": 2, "total_pages": 400},
            "lifecycle_changes": [resolved_item],
        })
        self.assertIn("*Action needed:* None — all reported findings are resolved.", resolved_res["message"])

    def test_failed_fix_posts_public_safe_error_and_rejects_private_ref(self):
        result = audit.render_notification(
            self._quiet_artifact(),
            state_pr_url="https://github.com/warpdotdev/docs/pull/876",
            fix_summary={"status": "failed", "error": "git push failed"},
        )
        self.assertTrue(result["should_post"])
        self.assertEqual(result["reason"], "auto-fix failed")
        self.assertIn("*Auto-fix failed:* Draft fix PR creation failed (git push failed). Audit state preserved.", result["message"])

        with self.assertRaises(audit.AuditError):
            audit.render_notification(
                self._quiet_artifact(),
                fix_summary={"status": "failed", "error": "failed reading /workspace/warp-server/billing/config/x.yaml"},
            )

    def test_all_fixes_failed_validation_posts_even_when_no_pr_opened(self):
        result_none = audit.render_notification(
            self._quiet_artifact(),
            state_pr_url="https://github.com/warpdotdev/docs/pull/876",
            fix_summary={"status": "none", "failed_validation_count": 1},
        )
        self.assertTrue(result_none["should_post"])
        self.assertEqual(result_none["reason"], "auto-fix failed")
        self.assertIn("1 selected fix failed validation", result_none["message"])
        self.assertIn("no draft fix PR opened", result_none["message"])

        result_failed = audit.render_notification(
            self._quiet_artifact(),
            state_pr_url="https://github.com/warpdotdev/docs/pull/876",
            fix_summary={
                "status": "failed",
                "failed_validation_count": 2,
                "error": "MDX build failed",
            },
        )
        self.assertTrue(result_failed["should_post"])
        self.assertEqual(result_failed["reason"], "auto-fix failed")
        self.assertIn("2 fixes failed validation", result_failed["message"])
        self.assertIn("MDX build failed", result_failed["message"])

    def test_fix_only_notification_includes_remaining_human_review_findings(self):
        artifact = {
            "coverage": "partial",
            "summary": {"new": 0, "changed": 0, "resolved": 0, "existing": 3, "active": 3},
            "report_context": {"pages_extracted": 5, "total_pages": 400, "carried_forward": 2},
            "lifecycle_changes": [],
            "active_findings": [
                {
                    "finding_id": "sha256:" + "1" * 64,
                    "title": "ai_auto_detection_enabled default mismatch",
                    "category": "settings-default",
                    "severity": "medium",
                    "status": "active",
                },
                {
                    "finding_id": "sha256:" + "2" * 64,
                    "title": "Zero data retention wording conflict",
                    "category": "privacy",
                    "severity": "high",
                    "status": "active",
                    "carried_forward_due_to_incomplete_run": True,
                },
                {
                    "finding_id": "sha256:" + "3" * 64,
                    "title": "Default command allowlist scope",
                    "category": "permissions",
                    "severity": "medium",
                    "status": "active",
                    "carried_forward_due_to_incomplete_run": True,
                },
            ],
        }
        fix_summary = {
            "status": "opened",
            "pr_url": "https://github.com/warpdotdev/docs/pull/1255",
            "fixed_finding_ids": ["sha256:" + "1" * 64],
            "fixed_titles": ["ai_auto_detection_enabled default mismatch"],
        }
        result = audit.render_notification(
            artifact,
            state_pr_url="https://github.com/warpdotdev/docs/pull/876",
            fix_pr_url=fix_summary["pr_url"],
            fix_summary=fix_summary,
        )
        self.assertTrue(result["should_post"])
        msg = result["message"]
        self.assertIn("*Needs human review (2, carried forward — not rechecked):*", msg)
        self.assertIn("• *Zero data retention wording conflict* (high · privacy · not rechecked)", msg)
        self.assertIn("• *Default command allowlist scope* (medium · permissions · not rechecked)", msg)

    def test_partial_run_mixed_verified_and_carried_forward_human_review_findings(self):
        artifact = {
            "coverage": "partial",
            "summary": {"new": 1, "changed": 0, "resolved": 0, "existing": 1, "active": 2},
            "report_context": {"pages_extracted": 5, "total_pages": 400, "carried_forward": 1},
            "lifecycle_changes": [],
            "active_findings": [
                {
                    "finding_id": "sha256:" + "4" * 64,
                    "title": "Newly verified security boundary wording",
                    "category": "security",
                    "severity": "high",
                    "status": "active",
                    "lifecycle": "new",
                },
                {
                    "finding_id": "sha256:" + "5" * 64,
                    "title": "Carried-forward privacy retention conflict",
                    "category": "privacy",
                    "severity": "medium",
                    "status": "active",
                    "lifecycle": "existing",
                    "carried_forward_due_to_incomplete_run": True,
                },
            ],
        }
        fix_summary = {
            "status": "opened",
            "pr_url": "https://github.com/warpdotdev/docs/pull/1256",
            "fixed_finding_ids": ["sha256:" + "9" * 64],
            "fixed_titles": ["Settings default fix"],
        }
        result = audit.render_notification(
            artifact,
            state_pr_url="https://github.com/warpdotdev/docs/pull/876",
            fix_pr_url=fix_summary["pr_url"],
            fix_summary=fix_summary,
        )
        msg = result["message"]
        self.assertIn(
            "*Needs human review (2, 1 carried forward — not rechecked):*",
            msg,
        )
        self.assertIn("• *Newly verified security boundary wording* (high · security)", msg)
        self.assertNotIn("security · not rechecked", msg)
        self.assertIn(
            "• *Carried-forward privacy retention conflict* (medium · privacy · not rechecked)",
            msg,
        )



class TestTargetedActiveReverificationAndQuoteValidation(unittest.TestCase):
    def _make_finding(self, finding_id: str, rel_path: str, quote: str) -> dict:
        return {
            "finding_id": finding_id,
            "title": f"Finding {finding_id}",
            "topic": "settings",
            "entity": "example_feature",
            "predicate": "default_enabled",
            "category": "settings-default",
            "severity": "high",
            "confidence": "high",
            "verdict": "contradiction",
            "status": "active",
            "lifecycle": "existing",
            "canonical_source": "public-source-derived",
            "authority_reason": "Public authority outranks docs prose.",
            "suggested_resolution": "Update docs to match public authority.",
            "claims": [
                {
                    "topic": "settings",
                    "entity": "example_feature",
                    "predicate": "default_enabled",
                    "polarity": "affirmative",
                    "qualifiers": {},
                    "value": {"type": "boolean", "raw": "enabled", "normalized": True},
                    "source_class": "docs-prose",
                    "quote": quote,
                    "source": {
                        "repository": "warpdotdev/docs",
                        "path": rel_path,
                        "line_start": 1,
                        "line_end": 1,
                    },
                },
                {
                    "topic": "settings",
                    "entity": "example_feature",
                    "predicate": "default_enabled",
                    "polarity": "affirmative",
                    "qualifiers": {},
                    "value": {"type": "boolean", "raw": "false", "normalized": False},
                    "source_class": "public-source-derived",
                    "quote": "default = false",
                    "source": {
                        "repository": "warpdotdev/warp",
                        "path": "settings.rs",
                        "line_start": 1,
                        "line_end": 1,
                    },
                },
            ],
        }

    def test_run_pipeline_paraphrase_with_zero_candidates_retains_active_finding(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            root = Path(tmpdir)
            doc_file = root / "src/content/docs/example.mdx"
            doc_file.parent.mkdir(parents=True, exist_ok=True)
            doc_file.write_text("The feature is enabled by default.\n", encoding="utf-8")

            state_dir = root / "state"
            state_dir.mkdir(parents=True, exist_ok=True)
            prior = audit.normalize_finding(self._make_finding(
                "f-paraphrase",
                "src/content/docs/example.mdx",
                "The feature defaults to enabled.",
            ))
            fid = prior["finding_id"]
            audit.write_json(state_dir / "findings.json", {"schema_version": 1, "findings": {fid: prior}})
            audit.write_json(state_dir / "manifest.json", {"schema_version": 1, "last_completed_run": None})

            inventory_path = root / "inventory.json"
            audit.write_json(inventory_path, {
                "pages": {"src/content/docs/example.mdx": {"extraction_status": "changed"}},
                "extraction_plan": {"selected_pages": ["src/content/docs/example.mdx"], "backlog_pages": []},
            })
            claims_path = root / "claims.json"
            audit.write_json(claims_path, {"claims": [], "processed_pages": ["src/content/docs/example.mdx"]})
            suppressions_path = root / "suppressions.json"
            audit.write_json(suppressions_path, {"schema_version": 1, "suppressions": []})

            args = audit.argparse.Namespace(
                claims=str(claims_path),
                inventory=str(inventory_path),
                repository_root=[f"warpdotdev/docs={root}"],
                state_dir=str(state_dir),
                authority_rules=str(audit.DEFAULT_AUTHORITY_RULES),
                authorities=None,
                redirects=None,
                suppressions=str(suppressions_path),
                artifact_json=str(root / "artifact.json"),
                artifact_markdown=str(root / "artifact.md"),
                candidate_output=None,
                run_id="run-paraphrase",
                source_commit="abc123",
                coverage="partial",
                source_availability=None,
                model_identifier="test",
                model_calls=0,
                pages=1,
                characters=0,
                no_state_write=False,
            )
            self.assertEqual(audit.run_pipeline(args), 0)
            artifact = audit.load_json(root / "artifact.json")
            self.assertEqual(artifact["coverage"], "partial")
            self.assertEqual(artifact["summary"]["resolved"], 0)
            self.assertEqual(artifact["summary"]["active"], 1)
            saved = audit.load_json(state_dir / "findings.json")["findings"][fid]
            self.assertEqual(saved["status"], "active")
            self.assertTrue(saved["needs_reverification"])

            authority_rules = audit.load_json(audit.DEFAULT_AUTHORITY_RULES)
            plan = audit.plan_auto_fixes(
                findings={fid: saved},
                authority_rules=authority_rules,
                open_prs=[],
                business_date="2026-12-22",
                existing_branches=[],
                docs_root=root,
            )
            self.assertEqual(plan["selected_findings"], [])
            self.assertIn(
                {"finding_id": fid, "reason": "stale_evidence_needs_reverification"},
                plan["skipped_ineligible"],
            )

    def test_affirmative_resolution_or_deleted_file_resolves_on_partial_never_on_blocked(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            docs_root = Path(tmpdir)
            doc_file = docs_root / "src/content/docs/example.mdx"
            doc_file.parent.mkdir(parents=True, exist_ok=True)
            doc_file.write_text("The feature defaults to disabled.\n", encoding="utf-8")

            f_verified = self._make_finding("f-verified", "src/content/docs/example.mdx", "The feature defaults to enabled.")
            f_deleted = self._make_finding("f-deleted", "src/content/docs/removed.mdx", "Old deleted page claim.")
            prev = {"findings": {"f-verified": f_verified, "f-deleted": f_deleted}}

            # Partial run with affirmative finding_id resolves f-verified and deleted-file resolves f-deleted
            lc_partial = audit.calculate_lifecycle(
                current_findings=[],
                previous_state=prev,
                run_id="run-3",
                complete=False,
                docs_root=docs_root,
                coverage="partial",
                resolved_finding_ids={"f-verified"},
            )
            self.assertEqual(lc_partial["findings"]["f-verified"]["status"], "resolved")
            self.assertEqual(lc_partial["findings"]["f-deleted"]["status"], "resolved")

            # Blocked run NEVER resolves either finding
            lc_blocked = audit.calculate_lifecycle(
                current_findings=[],
                previous_state=prev,
                run_id="run-4",
                complete=False,
                docs_root=docs_root,
                coverage="blocked",
                resolved_finding_ids={"f-verified"},
            )
            self.assertEqual(lc_blocked["findings"]["f-verified"]["status"], "active")
            self.assertEqual(lc_blocked["findings"]["f-deleted"]["status"], "active")


if __name__ == "__main__":
    unittest.main()
