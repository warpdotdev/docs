# Docs consistency audit auto-fix and immediate docs fixes

## Summary

This specification covers two coordinated deliverables requested for `warpdotdev/docs#1195`:

1. **Immediate docs fixes** (delivered in a separate, fast-merge PR in `warpdotdev/docs`): fix the two eligible findings from the 2026-12-09 consistency audit (`ai_auto_detection_enabled` default and the `/open-project-rules` slash command typo) plus closely related stale auto-detection default prose.
2. **Automated draft fix PRs for the Docs Consistency Audit** (delivered across `warpdotdev/docs` and `warpdotdev/docs-factory-config`): upgrade the recurring Monday/Wednesday/Friday `docs_consistency_audit` workflow from detection-only (V1) to open at most one batched **draft** fix PR per run for eligible, high-confidence, authority-backed findings while keeping policy-sensitive findings human-review-only and keeping the standing audit state PR (`docs#876`) separate.

This specification supersedes V1's four-week detection-only shadow mode in `specs/docs-consistency-audit/SPEC.md:353`. Auto-fix activates once the `warpdotdev/docs` and `warpdotdev/docs-factory-config` PRs merge and sync to the live factory.

## Product behavior

### Part 1: Immediate docs fixes (separate fast-merge PR)

1. Update `src/content/docs/terminal/settings/all-settings.mdx:318` so `ai_auto_detection_enabled` lists `Default: false` instead of `Default: true`, matching `warp/app/src/settings/ai.rs:1249-1258`.
2. Update `src/content/docs/agents/local-agents/interacting-with-agents/terminal-and-agent-modes.mdx:179-181` and `:324` to remove the stale claim that auto-detection is enabled by default for new Warp users, stating instead that both auto-detection toggles (`ai_auto_detection_enabled` and `nld_in_terminal_enabled`) default to off (`false`) in **Settings** > **Agents** > **Warp Agent** > **Input** (verified in `warp/app/src/settings/ai.rs:1249-1273,2403-2414`).
3. Update `src/content/docs/guides/configuration/how-to-create-project-rules-for-an-existing-project-astro-typescript-tailwind.mdx:42` to change `` `/open project rules` `` to `` `/open-project-rules` ``, matching line 38 and the registered slash command.
4. Leave all 7 carried-forward active findings in `docs#876` (5 high-severity `privacy`, 1 medium `permissions`, 1 medium `product-behavior` Codex notification setup conflict) unchanged for owner, Security, or Legal review.

### Part 2: Automated draft fix PRs in the recurring audit

1. After completing claim extraction, adjudication, and standing state persistence on `chore/docs-consistency-audit-state` (`docs#876`), an active scheduled run evaluates all active findings (newly detected, changed, reopened, and eligible carried-forward active findings) for auto-fix eligibility.
2. A finding is eligible for automated fixing only when all of the following conditions hold:
   - `status == "active"` and `confidence == "high"`.
   - `verdict` is in `{"contradiction", "stale"}`.
   - The finding is not in a human-review-only category or topic: `security`, `privacy`, `billing`, `billing-policy`, `permissions`, `permission`, `compliance`, `retention`, `training`, `telemetry`, `redaction`, or `data`.
   - The category rule in `references/authority_rules.json` does not set `"automated_resolution": false` and does not have an unresolved `"authority_tie": "human-review"`.
   - The finding does not set `requires_human_review: true` and does not violate `.agents/references/compliance-claims-policy.md`.
   - The finding is backed by a clear **public canonical or code authority**: at least one participating claim has a public authoritative `source_class` in `{"public-source-derived", "generated-visible-help", "public-cli-source", "released-openapi", "generated-reference", "terminology-glossary", "content-variables", "canonical-doc"}` AND `canonical_source` identifies that authoritative public source (excluding doc-vs-doc prose contradictions where no authoritative source outranks the conflicting prose).
   - At least one non-authoritative claim resides in `warpdotdev/docs` under `src/content/docs/` so a concrete public docs edit target exists.
3. Deduplication prevents duplicate fix PRs:
   - Before planning fixes, the run lists open PRs in `warpdotdev/docs`.
   - Skip any eligible finding whose `finding_id` already appears in an open PR's body.
   - Skip any eligible finding whose target docs file path overlaps any changed file in an open `factory/docs-consistency-fixes-*` PR.
   - Never modify or reuse the standing state branch `chore/docs-consistency-audit-state` (`docs#876`) for documentation fixes.
4. Per-run cap and priority:
   - Sort remaining eligible findings deterministically by severity (`high` > `medium` > `low`), then lifecycle (`new` > `reopened` > `changed` > `existing`), then `finding_id`.
   - Select findings greedily up to a cap of **10 findings** and **10 unique docs files** per run.
   - Defer overflow findings to the next run and record their count in the fix summary and Slack report.
5. Draft PR creation and guardrails:
   - When at least one eligible finding is selected, create a clean git worktree in `/workspace/docs` branched from `origin/main` as `factory/docs-consistency-fixes-YYYY-MM-DD` (using the Pacific business date; append `-2`, `-3`, etc. only if that remote branch already exists).
   - Apply minimal, surgical edits grounded strictly in the verified public canonical/code authority. Never edit `/workspace/warp` or `/workspace/warp-server`. Never include private repository paths, symbols, hashes, or paraphrases in commits, PR bodies, or Slack messages.
   - Run the applicable docs validation checks before pushing. If validation fails for a specific edit, drop that finding from the PR (recording it as `failed_validation`) rather than pushing broken docs. If no valid edits remain, do not open a PR.
   - Push the branch and open **one batched draft PR** in `warpdotdev/docs` labeled `factory:docs-factory`.
   - Never promote fix PRs to ready-for-review and never merge them automatically.
   - Every fix PR body must list each fixed `finding_id` (enabling deterministic deduplication on subsequent runs), the affected files, the public authority evidence, and the validation results.
6. Failure isolation:
   - Fix-PR failures must not corrupt or roll back the already-persisted audit state on `chore/docs-consistency-audit-state`.
   - If fix execution or PR creation fails, record the failure in the fix summary and include it in the single top-level Slack notification.
7. Actionable Slack reporting:
   - Preserve the at-most-one top-level Slack post to `#growth-docs` (`C09BVK0PL3Y`).
   - Trigger `should_post: true` when a draft fix PR is opened, when fix execution fails, or when existing V1 actionable lifecycle/blocked rules apply.
   - Include the draft fix PR link, fixed finding titles/counts, skipped (already-covered) count, deferred-by-cap count, and any remaining human-review findings.
8. Preserve the Human replies delivery boundary in `Docs Consistency Audit Agent`:
   - Human Slack replies in the audit thread still must not trigger audits, state writes, or fix PRs; they continue to direct requesters to start a new Docs Factory intake.

## Technical design

### Repository placement

The implementation spans two repositories and three PRs:

1. **Immediate docs-fix PR (`warpdotdev/docs`, fast-merge):**
   - `src/content/docs/terminal/settings/all-settings.mdx`
   - `src/content/docs/agents/local-agents/interacting-with-agents/terminal-and-agent-modes.mdx`
   - `src/content/docs/guides/configuration/how-to-create-project-rules-for-an-existing-project-astro-typescript-tailwind.mdx`
2. **Automation skill & script PR (`warpdotdev/docs`, reusing this spec branch `factory/docs-consistency-audit-auto-fix`):**
   - `.agents/skills/docs_consistency_audit/references/authority_rules.json`
   - `.agents/skills/docs_consistency_audit/scripts/audit_consistency.py`
   - `.agents/skills/docs_consistency_audit/scripts/test_audit_consistency.py`
   - `.agents/skills/docs_consistency_audit/SKILL.md`
   - `specs/docs-consistency-audit/SPEC.md` (update rollout/V1 detection-only note to reference this spec)
3. **Factory agent & automation PR (`warpdotdev/docs-factory-config`):**
   - `agents/Docs Consistency Audit Agent/agent.md`
   - `automations/monday-wednesday-friday-docs-consistency-audit/automation.md`

### 1. Authority rules update (`authority_rules.json`)

Add an explicit `permissions` category entry in `.agents/skills/docs_consistency_audit/references/authority_rules.json` with `"automated_resolution": false` and `"authority_tie": "human-review"`, matching `security`, `privacy`, `billing`, and `billing-policy`:

```json
"permissions": {
  "precedence": [
    "public-source-derived",
    "canonical-doc",
    "docs-prose",
    "faq"
  ],
  "authority_tie": "human-review",
  "automated_resolution": false
}
```

### 2. Deterministic fix planner (`audit_consistency.py`)

Add a `plan-fixes` subcommand to `.agents/skills/docs_consistency_audit/scripts/audit_consistency.py`:

```bash
python3 .agents/skills/docs_consistency_audit/scripts/audit_consistency.py plan-fixes \
  --state-dir STATE_WORKTREE/.agents/state/docs_consistency_audit \
  --authority-rules .agents/skills/docs_consistency_audit/references/authority_rules.json \
  --open-prs /tmp/docs-open-prs.json \
  --business-date YYYY-MM-DD \
  --existing-branches /tmp/docs-remote-fix-branches.json \
  --max-findings 10 \
  --max-files 10 \
  --output /tmp/docs-consistency-fix-plan.json
```

#### Core constants and helpers

- `HUMAN_REVIEW_TERMS = {"security", "privacy", "billing", "retention", "training", "telemetry", "permission", "permissions", "redaction", "data", "compliance"}`
- `AUTO_FIX_AUTHORITY_CLASSES = {"public-source-derived", "generated-visible-help", "public-cli-source", "released-openapi", "generated-reference", "terminology-glossary", "content-variables", "canonical-doc"}`
- `FIX_BRANCH_PREFIX = "factory/docs-consistency-fixes-"`
- `plan_auto_fixes(findings, authority_rules, open_prs, business_date, existing_branches, max_findings=10, max_files=10) -> dict[str, Any]`

#### Eligibility and deduplication logic

For each finding in `findings.json`:

1. Skip non-active findings (`finding.get("status") != "active"`).
2. Classify as `skipped_ineligible` (with a machine-readable `reason`) if any check fails:
   - `confidence != "high"` (`"confidence_not_high"`)
   - `verdict not in {"contradiction", "stale"}` (`"verdict_not_fixable"`)
   - `requires_human_review` is true or any token in `category` or `topic` matches `HUMAN_REVIEW_TERMS` (`"human_review_category"`)
   - Category entry in `authority_rules["categories"]` has `automated_resolution is False` (`"automated_resolution_disabled"`)
   - No participating claim has a `source_class` in `AUTO_FIX_AUTHORITY_CLASSES` that outranks the conflicting docs claim per `authority_rules`, or `canonical_source` is missing/ambiguous (`"no_clear_public_authority"`)
   - No non-authoritative claim points to a `warpdotdev/docs` path under `src/content/docs/` (`"no_editable_docs_target"`)
   - Private reference check (`ensure_no_private_reference(finding)`) fails.
3. Deduplicate against `open_prs` (excluding `chore/docs-consistency-audit-state`):
   - If `finding["finding_id"]` appears in any open PR's `body`, add to `skipped_open_pr` with the matching PR URL.
   - Compute `target_files`: the sorted unique `warpdotdev/docs` `src/content/docs/...` paths of non-authoritative claims in the finding. If any path in `target_files` appears in `files` of an open PR whose `headRefName` starts with `FIX_BRANCH_PREFIX`, add to `skipped_open_pr` with the matching PR URL.
4. Sort remaining eligible findings by:
   - `({"high": 0, "medium": 1, "low": 2}.get(severity, 3), {"new": 0, "reopened": 1, "changed": 2, "existing": 3}.get(effective_lifecycle, 4), finding_id)`
5. Greedily select findings into `selected_findings` while `len(selected_findings) < max_findings` and `len(selected_files | finding_target_files) <= max_files`. Place remaining eligible findings into `deferred_by_cap`.
6. Compute `branch_name`: start with `f"factory/docs-consistency-fixes-{business_date}"`; if present in `existing_branches`, try `-2`, `-3`, etc.

#### Output schema (`/tmp/docs-consistency-fix-plan.json`)

```json
{
  "schema_version": 1,
  "business_date": "2026-12-09",
  "branch_name": "factory/docs-consistency-fixes-2026-12-09",
  "max_findings": 10,
  "max_files": 10,
  "selected_findings": [],
  "target_files": [],
  "skipped_open_pr": [],
  "skipped_ineligible": [],
  "deferred_by_cap": []
}
```

### 3. Notification and run-log updates (`audit_consistency.py`)

Extend `render_notification` (`audit_consistency.py:3072-3206`) and the `notification` subcommand (`audit_consistency.py:3548-3556`) with optional arguments:

- `--fix-pr-url`: HTTPS URL of the draft fix PR opened in this run (optional).
- `--fix-summary`: path to a JSON file containing `{ "status": "opened" | "none" | "failed", "pr_url": str | None, "fixed_finding_ids": [...], "fixed_titles": [...], "skipped_open_pr_count": int, "deferred_by_cap_count": int, "failed_validation_count": int, "error": str | None }` (optional).

Behavior changes in `render_notification`:

1. Update the header description from `"Checks public documentation for conflicting or stale claims. It does not edit docs."` to `"Checks public documentation for conflicting or stale claims and opens draft fix PRs for eligible authority-backed findings."`
2. Set `should_post = blocked or bool(actionable) or fix_status in {"opened", "failed"}`.
3. When `fix_status == "opened"` and `fix_pr_url` is set:
   - Include a `*Draft fix PR:*` section linking `fix_pr_url`, listing the count and up to 3 fixed titles, and noting any skipped-open-PR or deferred-by-cap counts.
   - In `finding_message()`, if a finding's `finding_id` is in `fixed_finding_ids`, show `Action: Draft fix opened in the linked PR.` instead of requesting a manual edit.
4. When `fix_status == "failed"`:
   - Include a public-safe `*Auto-fix:*` failure note without exposing private details or invalidating the persisted audit state.
5. Keep the explicit distinction between the draft fix PR (`Draft fix PR`) and the standing state PR (`Saved findings and audit history — stores audit state, not documentation fixes`).
6. Run `ensure_no_private_reference` on `fix_summary` before rendering.

### 4. Skill workflow update (`.agents/skills/docs_consistency_audit/SKILL.md`)

1. Replace the V1 "Detection-only boundary" section (`SKILL.md:19-33`) with **Auto-fix boundary and ownership**:
   - Keep existing skill ownership (`style_lint`, `validate_ui_refs`, `missing_docs`, `check_for_broken_links`, `weekly-404-monitor`, `openapi-publication.md`).
   - Document the exact auto-fix eligibility rules, human-review-only exclusions, compliance policy check (`.agents/references/compliance-claims-policy.md`), deduplication rules, and 10-finding / 10-file cap.
2. Add **Step 8.5: Plan and open batched draft fix PR (when eligible)** between state persistence (step 8) and Slack notification (step 9):
   - Fetch open PRs via `GH_PAGER=cat gh pr list --repo warpdotdev/docs --state open --limit 100 --json number,title,headRefName,body,files,url > /tmp/docs-open-prs.json`.
   - Fetch existing remote fix branches via `git ls-remote --heads origin 'refs/heads/factory/docs-consistency-fixes-*'` into `/tmp/docs-remote-fix-branches.json`.
   - Run `audit_consistency.py plan-fixes ... --output /tmp/docs-consistency-fix-plan.json`.
   - If `selected_findings` is non-empty:
     - Create a clean temporary worktree off `origin/main` on `branch_name`.
     - Apply minimal, surgical edits for each selected finding using only the verified public canonical/code authority.
     - Run docs validation checks (`python3 .agents/skills/style_lint/style_lint.py` on changed files, `python3 .agents/skills/validate_ui_refs/validate_ui_refs.py` if UI refs touched, and `git diff --check`).
     - Commit only the edited docs files (never state, logs, or `/tmp` artifacts), push `branch_name`, open a **draft** PR titled `docs: fix consistency audit findings (YYYY-MM-DD)` with the `factory:docs-factory` label, include every fixed `finding_id` and public authority citation in the PR body, and verify with `gh pr view`.
     - Write `/tmp/docs-consistency-fix-summary.json`.
   - Remove the temporary fix worktree after pushing (leaving `/workspace/docs` clean).
3. Update Step 9 (`SKILL.md:418-460`) to pass `--fix-pr-url` and `--fix-summary` to `audit_consistency.py notification`.
4. Update the Run log format (`SKILL.md:524-542`) to allow an optional `- Fix PR: URL | none | failed` line (keeping entries concise).

### 5. Factory agent & automation updates (`warpdotdev/docs-factory-config`)

1. In `agents/Docs Consistency Audit Agent/agent.md`:
   - Update frontmatter `description` (`agent.md:2`) to reflect that scheduled runs detect semantic conflicts and open batched draft fix PRs for eligible high-confidence authority-backed findings.
   - Keep `## Dispatch the current delivery first` (`agent.md:8-33`) and `## Human replies` (`agent.md:35-68`) strict: human Slack replies still never run audits, mutate state, or open fix PRs, and still direct requesters to start a new Docs Factory intake.
   - Update `## Scheduled audit` (`agent.md:81-85`): replace the V1 detection-only prohibition with the bounded auto-fix rules:
     - Standing state changes stay isolated on `chore/docs-consistency-audit-state` (`docs#876`).
     - Eligible fixes go into at most one batched **draft** PR per run on `factory/docs-consistency-fixes-YYYY-MM-DD` (capped at 10 findings / 10 files, labeled `factory:docs-factory`, never auto-ready or auto-merged).
     - Keep `security`, `privacy`, `billing`, `billing-policy`, `permissions`, and compliance-sensitive findings human-review-only.
     - Treat `/workspace/warp` and `/workspace/warp-server` as strictly read-only.
     - Pass `--fix-pr-url` and `--fix-summary` to `audit_consistency.py notification` so the single top-level `#growth-docs` message includes the draft fix PR.
2. In `automations/monday-wednesday-friday-docs-consistency-audit/automation.md`:
   - Replace `"Preserve the V1 detection-only boundary."` (`automation.md:29`) with instructions to open at most one batched draft fix PR per run for eligible high-confidence authority-backed findings per the repo-local skill while keeping policy-sensitive findings human-review-only and standing state separate.

## Decisions

### 1. Auto-fix PR grouping and lifecycle

- **Options considered:**
  - *One batched draft fix PR per run (`factory/docs-consistency-fixes-YYYY-MM-DD`)*, skipping findings/files already covered by an open fix PR.
  - *One standing long-lived draft fix PR* that refreshes on every run.
  - *One draft PR per finding or topic*.
- **Trade-offs:** A standing PR risks colliding with human review edits and accumulating unrelated diffs across weeks. Per-finding PRs create review fatigue when multiple mechanical fixes surface in one run. One batched draft PR per run with open-PR deduplication keeps each PR reviewable, avoids clobbering human edits on open PRs, and keeps standing state PR `docs#876` completely separate.
- **Decision (user-confirmed):** One batched draft fix PR per run (`factory/docs-consistency-fixes-YYYY-MM-DD`), skipping findings/files already covered by an open fix PR, keeping `docs#876` separate.

### 2. Auto-fix eligibility criteria

- **Options considered:**
  - *High-confidence findings backed by a clear public canonical or code authority*, including eligible active carried-forward findings, excluding policy-sensitive categories.
  - *Also auto-fix doc-vs-doc prose contradictions* without a code/canonical authority.
  - *Only auto-fix brand-new/changed findings* (ignoring carried-forward active findings).
- **Trade-offs:** Auto-fixing prose-vs-prose conflicts without a strong authority risks picking the wrong page as truth. Ignoring carried-forward eligible findings would leave valid mechanical fixes stranded after partial runs.
- **Decision (user-confirmed):** Auto-fix only high-confidence findings backed by a clear public canonical or code authority, including eligible active carried-forward findings not already covered by an open fix PR; keep `security`, `privacy`, `billing`, `billing-policy`, `permissions`, and compliance-sensitive findings human-review-only.

### 3. PR guardrails and rollout

- **Options considered:**
  - *Always draft PRs, capped at 10 findings / 10 files per run, superseding V1's 4-week detection-only shadow mode.*
  - *Open as ready-for-review PRs* or *retain 4-week detection-only shadow mode*.
- **Trade-offs:** Draft PRs with a 10-finding / 10-file cap keep automated diffs bounded and guarantee human review before merge. Superseding the 4-week shadow mode matches the requester's explicit direction to activate auto-fix now.
- **Decision (user-confirmed):** Always open fix PRs as draft PRs (never auto-ready or auto-merge), cap at up to 10 findings / 10 files per run (deferring overflow to the next run), and supersede V1's 4-week detection-only shadow mode once merged and synced.

### 4. Immediate docs fixes scope and PR split

- **Options considered:**
  - *Separate fast-merge docs PR* for the immediate findings (`all-settings.mdx`, `terminal-and-agent-modes.mdx`, and the project-rules guide), leaving the 7 carried-forward findings in `docs#876` untouched.
  - *Bundle immediate docs fixes into the automation skill/script PR*, or also include the Codex notification setup conflict now.
- **Trade-offs:** Separating the immediate docs fixes lets readers get accurate docs immediately without waiting for cross-repo automation review, and avoids guessing on the 7 carried-forward findings that require owner/Security/Legal confirmation.
- **Decision (user-confirmed):** Ship the immediate docs fixes in a separate fast-merge PR in `warpdotdev/docs`, leaving the 7 carried-forward findings in `docs#876` for owner/Security/Legal review.

## Assumptions

- **Assumption:** If `factory/docs-consistency-fixes-YYYY-MM-DD` already exists on `origin` (for example, from an earlier manual run on the same Pacific business date), `plan-fixes` appends `-2`, `-3`, etc. instead of force-pushing or failing.
- **Assumption:** The audit agent applies the `factory:docs-factory` label and records the fixed `finding_id` values in the draft fix PR body so future runs can deduplicate deterministically via `gh pr list --json ...`.
- **Assumption:** Scheduled runs record an optional `- Fix PR: <URL> | none | failed` line in `.agents/logs/docs_consistency_audit_runs.md` when updating the standing state branch, or record fix-PR status in run output and Slack if state was persisted prior to fix PR creation.

## Out of scope

- Fixing the 7 carried-forward active findings in `docs#876` (5 high-severity `privacy`, 1 medium `permissions`, 1 medium `product-behavior` Codex notification setup conflict).
- Auto-merging or auto-marking fix PRs as ready for review.
- Auto-fixing `security`, `privacy`, `billing`, `billing-policy`, `permissions`, or compliance-sensitive findings.
- Auto-fixing doc-vs-doc prose contradictions that lack a clear public canonical or code authority.
- Modifying `/workspace/warp` or `/workspace/warp-server` during audit runs.
- Changing the Monday/Wednesday/Friday 10:00 a.m. Pacific schedule or the Human replies delivery boundary in `Docs Consistency Audit Agent`.

## Validation criteria

Implementation is complete only when all checks below pass.

### Part 1: Immediate docs-fix PR (`warpdotdev/docs`)

1. Verify `src/content/docs/terminal/settings/all-settings.mdx:318` states `Default: false` for `ai_auto_detection_enabled`, `src/content/docs/agents/local-agents/interacting-with-agents/terminal-and-agent-modes.mdx` no longer claims auto-detection is enabled by default for new Warp users, and `src/content/docs/guides/configuration/how-to-create-project-rules-for-an-existing-project-astro-typescript-tailwind.mdx:42` uses `` `/open-project-rules` ``.
2. Run `python3 .agents/skills/style_lint/style_lint.py` on all modified MDX files and confirm zero errors.
3. Run `python3 .agents/skills/validate_ui_refs/validate_ui_refs.py` on all modified MDX files and confirm zero errors.
4. Run `npm run build` in `/workspace/docs` and confirm the Astro/Starlight build succeeds.
5. Run `git diff --check` in `/workspace/docs` and confirm zero whitespace errors.
6. Confirm the immediate docs-fix PR is a separate PR in `warpdotdev/docs` labeled `factory:docs-factory` and does not touch any of the 7 carried-forward findings in `docs#876`.

### Part 2: Audit automation upgrade (`warpdotdev/docs` and `warpdotdev/docs-factory-config`)

1. Run `python3 .agents/skills/docs_consistency_audit/scripts/test_audit_consistency.py` in `/workspace/docs`. Unit tests must cover:
   - `plan-fixes` eligibility: accepts high-confidence authority-backed `settings-default`, `slash-command`, `cli`, `api`, `terminology`, and source-backed `product-behavior` findings (both new and carried-forward `existing`).
   - `plan-fixes` exclusions: rejects `security`, `privacy`, `billing`, `billing-policy`, `permissions`, `compliance`, `requires_human_review: true`, `automated_resolution: false`, medium/low confidence, non-fixable verdicts, and doc-vs-doc prose contradictions without a clear public canonical/code authority.
   - `plan-fixes` deduplication: skips findings whose `finding_id` appears in an open PR body and skips findings whose target files overlap an open `factory/docs-consistency-fixes-*` PR, while ignoring `chore/docs-consistency-audit-state` (`docs#876`).
   - `plan-fixes` cap and ordering: enforces the 10-finding and 10-file caps in deterministic priority order, records overflow in `deferred_by_cap`, and generates collision-safe branch names (`-2`, `-3`).
   - `notification`: posts (`should_post: true`) when `fix_summary.status` is `"opened"` or `"failed"` even with zero new lifecycle changes, renders the draft fix PR link separately from the standing state PR, updates fixed finding actions, and rejects any private reference in `fix_summary`.
2. Run `python3 .agents/skills/docs_consistency_audit/scripts/audit_consistency.py benchmark --output /tmp/docs-consistency-benchmark.json` in `/workspace/docs` and confirm all 24 benchmark cases and negative controls continue to pass.
3. Run `python3 .agents/skills/style_lint/style_lint.py --all --output /tmp/style-lint.json` and `python3 .agents/skills/validate_ui_refs/validate_ui_refs.py --all --output /tmp/ui-refs.json` in `/workspace/docs`.
4. Run `python3 "/agent/opt/warpdotdev/oz-dev/resources/bundled/skills/factory-files/scripts/validate_factory_files.py" /workspace/docs-factory-config` and confirm it exits `0` (do not treat exit `2` as a pass).
5. Run `git diff --check` in both `/workspace/docs` and `/workspace/docs-factory-config`.
6. Verify `agents/Docs Consistency Audit Agent/agent.md` retains the `## Dispatch the current delivery first` and `## Human replies` boundaries unchanged in effect (human Slack replies still never run audits, edit docs, or open PRs).
7. No visual proof is required for the automation upgrade; for the separate immediate docs-fix PR, follow `docs-quality` verification rules (no layout or visual component changes, prose/inline-code text fixes only).
