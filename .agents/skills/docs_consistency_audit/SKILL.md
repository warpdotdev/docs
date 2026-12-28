---
name: docs_consistency_audit
description: >-
  Audit Warp's current public docs for semantic contradictions, stale factual claims,
  conflicting plan or billing rules, security or privacy inconsistencies, CLI and API
  drift, and competing canonical explanations. Use for a manual consistency audit, the
  Monday/Wednesday/Friday scheduled audit, Falconer benchmark validation, lifecycle
  checks for new, changed, existing, reopened, and resolved findings, or opening a
  bounded batched draft fix PR for eligible high-confidence authority-backed findings.
---

# Docs consistency audit

Find conflicting factual claims without sending the full docs corpus to one prompt.
Deterministic code owns inventory, normalization, blocking, authority selection,
fingerprints, lifecycle, and state. Model reasoning is limited to bounded claim
extraction and unresolved semantic adjudication.

## Auto-fix boundary and ownership

After persisting audit state on `chore/docs-consistency-audit-state`, an active run
may open at most **one batched draft fix PR** per run for eligible, high-confidence,
authority-backed findings. Existing skills retain their ownership:

- Exact terminology and style findings go to `style_lint`.
- Settings paths and Command Palette names go to `validate_ui_refs`.
- Surface coverage and code-surface extraction go to `missing_docs`.
- Broken links and redirect gaps go to `check_for_broken_links` or
  `weekly-404-monitor`.
- Public OpenAPI drift is reported to the server workflow owner through
  `.agents/references/openapi-publication.md`; this audit never publishes a spec.

Record delegated findings in the run artifact. Do not duplicate them as consistency
findings.

A finding is eligible for automated fixing only when all of the following hold:

- `status == "active"`, `confidence == "high"`, and `verdict` is `contradiction` or `stale`.
- The finding is not in a human-review-only category or topic (`security`, `privacy`,
  `billing`, `billing-policy`, `permissions`, `permission`, `compliance`, `retention`,
  `training`, `telemetry`, `redaction`, or `data`), does not set `requires_human_review: true`,
  and its category rule in `references/authority_rules.json` does not set
  `"automated_resolution": false` or hit an unresolved `"authority_tie": "human-review"`.
- The edit complies with `.agents/references/compliance-claims-policy.md`.
- A participating public claim is identified by `canonical_source` as the sole authority:
  either it has a public authoritative `source_class` (`public-source-derived`,
  `generated-visible-help`, `public-cli-source`, `released-openapi`, `generated-reference`,
  `terminology-glossary`, `content-variables`, or `canonical-doc`) that strictly outranks
  the conflicting docs claim and matches `canonical_source` uniquely, or—for straightforward
  non-policy `contradiction` findings between editable public `docs-prose` pages under
  `src/content/docs/` where the category does not set `"authority_tie": "human-review"`—
  `canonical_source` unambiguously matches exactly one canonical claim/page while leaving
  at least one other editable docs page as the target. Equal-rank generated-reference ties,
  equal-rank `stale` findings, and ambiguous selectors stay human-review-only.
- At least one non-authoritative claim targets a `warpdotdev/docs` file under `src/content/docs/`.
- Neither the `finding_id` (in any open PR body) nor its target docs files (in any open
  `factory/docs-consistency-fixes-*` PR) are already covered by an open PR (ignoring
  `chore/docs-consistency-audit-state`).

Per-run guardrails:

- Cap each draft fix PR at **10 findings** and **10 unique docs files**; defer overflow
  to the next run.
- Always open fix PRs as **draft** PRs labeled `factory:docs-factory` and `warpy-factory`
  following `.agents/references/doc-quality-policy.md`. Never auto-ready or auto-merge.
- Never edit `/workspace/warp` or `/workspace/warp-server`. Never mix docs fixes onto
  `chore/docs-consistency-audit-state`.

## Environment and state

Run every command from `/workspace/docs`. The workflow requires:

- `/workspace/docs` at the current default branch for public documentation and the
  released OpenAPI document.
- `/workspace/warp` at its current default branch as the public client and CLI source.
- `/workspace/warp-server` at its current default branch as a read-only authority input.
  Private source is transient evidence only.
- The connected Slack MCP for the scheduled agent. Post only to `#growth-docs`
  (`C09BVK0PL3Y`) and only under the actionable-only rule below.

Generated state lives on `chore/docs-consistency-audit-state`, under
`.agents/state/docs_consistency_audit/`. Keep exactly one standing pull request titled
`chore: docs consistency audit state`. The state branch also carries
`.agents/logs/docs_consistency_audit_runs.md`.

Never fall back to `main` when the state branch exists but cannot be fetched. A quieter,
stale state can change lifecycle answers and is worse than a blocked run.

Files under `/tmp` that contain private authority records must never be committed,
uploaded, or included in a run artifact. Public candidates, generated state, run
artifacts, and Slack payloads may contain only public claims and public support quotes.
They must not contain a private repository, path, symbol, identifier, source hash,
configuration value, or paraphrase that identifies private evidence.

## Scheduled guard

The paired schedules cover Pacific daylight and standard time. Before any research, run:

```bash
python3 .agents/skills/docs_consistency_audit/scripts/audit_consistency.py schedule-guard
```

Exit `0` means the local time in `America/Los_Angeles` is Monday, Wednesday, or Friday
at 10:00 a.m. Continue. Exit `10` is the inactive half of the pair: write exactly one run
output line stating that the Pacific-time guard was inactive, then stop without reading
state, changing files, or posting to Slack. Any other exit is a blocked run.

After fetching the standing state branch, atomically claim the Pacific business date
before extraction, state mutation, or reporting:

```bash
python3 .agents/skills/docs_consistency_audit/scripts/audit_consistency.py claim-schedule \
  --state-dir STATE_WORKTREE/.agents/state/docs_consistency_audit \
  --event-id RUN_ID
```

Exit `0` creates `schedule_claims/YYYY-MM-DD.json`. Commit and push that receipt by
itself before continuing. Use a lease against the fetched remote SHA. If the push loses
a race, fetch the winning state branch. When it contains the same business-date receipt,
stop as a successful duplicate without extracting claims, mutating state, or posting to
Slack. Exit `11` is the same successful duplicate outcome. Any other result blocks the
run. The later state-tree replacement must preserve all schedule receipts.

## Workflow

### 1. Preflight sources and state

```bash
python3 .agents/skills/docs_consistency_audit/scripts/audit_consistency.py preflight \
  --docs-repo /workspace/docs \
  --warp-repo /workspace/warp \
  --warp-server /workspace/warp-server \
  --sync-sources \
  --fetch-state-branch \
  --output /tmp/docs-consistency-preflight.json
```

`--sync-sources` fetches `origin`'s default branch and fast-forwards clean default-branch
checkouts of `/workspace/docs`, `/workspace/warp`, and `/workspace/warp-server` so
prewarmed sandboxes do not block on stale commits. It never edits, commits, or pushes to
any source repository, and blocks if a checkout is dirty, on a non-default branch, or
cannot fast-forward.

Record all three commits and branches. Do not use a non-default source branch as proof of
released behavior. When the state branch exists, check it out in a temporary worktree or
read its state files through `git show`; never replace the implementation checkout with
the state branch.

If the state branch does not exist, this is a bootstrap. The bootstrap stays manual until
the rollout gate passes.

### 2. Run adjacent deterministic checks

Run the owning checks and save their machine-readable output:

```bash
python3 .agents/skills/style_lint/style_lint.py --all --output /tmp/style-lint.json
python3 .agents/skills/validate_ui_refs/validate_ui_refs.py --all --output /tmp/ui-refs.json
```

Import only relevant ownership and delegation signals. A failure in an adjacent check
blocks only when its missing output can change the audit answer; record other
unavailability in the full artifact and lower confidence. Do not run unit test suites
(`test_audit_consistency.py`, `test_audit_docs.py`) or `benchmark` during routine
scheduled runs; those belong in `## Verification` when changing audit code, rules, or
schedules.

### 3. Inventory pages and plan extraction

For a bootstrap or deliberate cache invalidation, add `--full`:

```bash
python3 .agents/skills/docs_consistency_audit/scripts/audit_consistency.py inventory \
  --docs-repo /workspace/docs \
  --previous-manifest /tmp/prior-docs-consistency-manifest.json \
  --max-pages 80 \
  --max-characters 750000 \
  --output /tmp/docs-consistency-inventory.json
```

Keep `--max-pages 80 --max-characters 750000` on scheduled runs; do not shrink
`--max-pages` to small ad-hoc subsets (such as 4–12 pages). The script prioritizes
previously deferred `backlog_pages` ahead of newly changed pages so backlogs drain
deterministically instead of starving behind alphabetical churn. It excludes changelog
history, release notes, the 404 page, third-party open-source license notices, redirect
stubs, and reviewed historical migration text before model work. It records route, title,
headings, role, source hash, and candidate factual sections. Only new, changed, deleted,
or invalidated pages enter extraction.

If the configured page or character budget is exhausted, finish the current shard, mark
coverage `partial`, retain the backlog, and do not resolve findings. For every deferred
page, carry forward its prior page manifest entry, source hash, claim shard, and claims.
Do not advance a deferred page to the newly observed hash until its extraction validates.
The next run prioritizes previously deferred `backlog_pages` ahead of alphabetical restarts so LLM extraction rotates through the entire corpus. Deterministic full-corpus checks (`deterministic_full_corpus_pages`) cover every non-excluded page on every run regardless of `--max-pages` or `--max-characters`.

### 4. Refresh structured authorities

```bash
python3 .agents/skills/docs_consistency_audit/scripts/audit_consistency.py adapters \
  --docs-repo /workspace/docs \
  --warp-repo /workspace/warp \
  --warp-server /workspace/warp-server \
  --fetch-pricing \
  --output /tmp/docs-consistency-authorities.json
```

This reuses the `missing_docs` CLI and OpenAPI extractors, parses effective self-serve
billing policies with inheritance, extracts public settings defaults (`settings-default`),
static slash commands (`slash-command`) and default slash-command shortcuts
(`keyboard-shortcut`), and OpenAPI query parameters (`api-parameter`), records public and
server OpenAPI hashes, and records terminology and content-variable hashes. Generated CLI
help, when available, replaces source parsing as the stronger CLI authority. Record
visible feature flags with generated help.

Adapters emit `authority_records`, not public claims. Each record has a validated typed
value, qualifiers, source class, visibility, and release scope. Private records stay in
the transient authority file and may guide comparison, but reportability always requires
support from exact public quotes. Only the redacted authority count and release-scope
summary may leave the transient comparison process.

The released `developers/agent-api-openapi.yaml` is the public API authority.
`warp-server/public_api/openapi.yaml` is only a freshness and provenance check. Never
turn an internal route into a public claim.

### 5. Extract claims from changed sections

Process all `selected_pages` from the inventory plan in bounded batches until
`remaining_selected_pages` reaches `0`:

```bash
python3 .agents/skills/docs_consistency_audit/scripts/audit_consistency.py extract-batch \
  --inventory /tmp/docs-consistency-inventory.json \
  --docs-repo /workspace/docs \
  --claims /tmp/docs-consistency-claims.json \
  --batch-pages 15 \
  --batch-characters 120000 \
  --output /tmp/docs-consistency-batch.json
```

Each packet supplies page metadata (`path`, `route`, `title`, `role`, `source_sha256`),
exact numbered source lines for every candidate section, and any `zero_candidate_pages`
requiring no model claims. Extract claims for the batch into
`/tmp/docs-consistency-batch-claims.json`, then validate and merge immediately:

```bash
python3 .agents/skills/docs_consistency_audit/scripts/audit_consistency.py merge-claims \
  --base /tmp/docs-consistency-claims.json \
  --batch /tmp/docs-consistency-batch-claims.json \
  --inventory /tmp/docs-consistency-inventory.json \
  --include-zero-candidate-pages \
  --repository-root warpdotdev/docs=/workspace/docs \
  --redirects /workspace/docs/vercel.json \
  --output /tmp/docs-consistency-claims.json
```

Repeat `extract-batch` and `merge-claims` until all `selected_pages` are extracted. Only
if the session genuinely approaches execution limits after completing multiple batches,
pass `--defer-unprocessed` to `run` in step 7 so remaining selected pages move cleanly
into `backlog_pages` with `coverage: partial` instead of losing completed batches.

Each claim must contain:

- `source`: repository, path, route, heading, stable heading anchor, exact line range,
  and content SHA-256.
- normalized `topic`, `entity`, and `predicate`;
- typed `value`;
- qualifiers for plans, operating systems, architectures, shells, versions, install
  methods, environments, actors, release status, legacy state, time scope, and explicit
  exceptions;
- polarity, exact quote, extraction confidence, and source class.

Accept value types `boolean`, `integer`, `decimal`, `duration`, `bytes`, `plan`,
`ordered-list`, `enum`, `path`, `flag`, `parameter`, `version`, `date`, `range`,
`support-matrix`, and `free-text`.

Reject a model response when a quote is not an exact substring of the specified source
lines, a line range is invalid, or required fields are missing. Retry schema-invalid
model output at most twice. A third failure blocks the run and preserves prior state.

Load verified redirects from `/workspace/docs/vercel.json` before normalization. Claim
identity uses the final redirect destination while the claim retains its original path,
route, lines, and quote as provenance. A move without a verified redirect creates a new
claim identity.

General explanatory prose is not a claim unless it asserts product behavior,
availability, limits, defaults, requirements, identifiers, or lifecycle state.

### 6. Block and compare

The script compares only claims with the same `topic + entity + predicate`. It splits
blocks by incompatible qualifiers and centers large blocks on the highest compatible
authority. Run exact typed detectors before model adjudication.

Run a comparison prepass with the same `run` arguments shown in step 7 (including both
`--repository-root warpdotdev/docs=/workspace/docs` and
`--repository-root warpdotdev/warp=/workspace/warp` so source-backed deterministic
candidates validate and adjudicate against the public `warp` checkout), plus
`--no-state-write` and
`--candidate-output /tmp/docs-consistency-candidates.json`. Review every candidate,
including exact typed mismatches, with the model and the context below. Exact comparison
creates a candidate; it never creates a reportable finding by itself. Add accepted model
decisions to the claims input under `adjudicated_findings` before the state-writing run.
Each adjudication must include `candidate_id`, every supported public `claim_id`, exact
public `scope_quotes`, `qualifier_status`, `context_complete`, one allowed verdict,
rationale, authority reason, and suggested resolution class. A candidate without a
matching valid adjudication remains unverified and cannot enter findings or notifications.
The script rejects unsupported quotes and schema-incomplete adjudications.

When consulting saved finding metadata, use the candidate's `candidate_id` from the
prepass output, not its array index or category:

```bash
python3 .agents/skills/docs_consistency_audit/scripts/audit_consistency.py prior-finding \
  --candidates /tmp/docs-consistency-candidates.json \
  --candidate-id CANDIDATE_ID \
  --state-dir STATE_WORKTREE/.agents/state/docs_consistency_audit
```

Replace `CANDIDATE_ID` with the selected candidate's ID. This read-only command prints
JSON with `finding` set to the saved finding for the same stable claim pair, or `null`
when none exists. Categories describe findings, not identities; a `cli` topic can have
a `permissions` category. A missing match is normal: write a fresh adjudication without
saved metadata. Multiple matches or an unknown candidate block comparison. Treat saved
metadata as history only; recheck current public scope, verdict, severity, and confidence
before submitting an adjudication. Do not copy a prior decision as current evidence.

Two narrower claims with disjoint qualifiers do not conflict. A universal claim can
conflict with a narrower counterexample unless the universal claim contains matching
exception language.

Before reporting any surviving semantic suspect, read:

- the complete section for every claim;
- the preceding and following section when either establishes scope;
- page title and frontmatter;
- the applicable authority excerpt; and
- any matching suppression.

The verifier returns exactly one of `contradiction`, `stale`,
`duplicate-canonical`, `gap`, `intentional-exception`, `insufficient-evidence`, or
`not-related`. It must quote the scope language supporting its decision. Unknown
qualifiers or incomplete scope reduce confidence from high to medium. Incomplete context
or a non-reportable verdict suppresses the candidate.

Security, privacy, data handling, retention, training, telemetry, permission, redaction,
and billing-policy conflicts always require human review. Authority identifies likely
ownership; it never authorizes an automatic resolution.

### 7. Calculate lifecycle and write artifacts

Write validated claims to a JSON file, then run:

```bash
python3 .agents/skills/docs_consistency_audit/scripts/audit_consistency.py run \
  --claims /tmp/docs-consistency-claims.json \
  --inventory /tmp/docs-consistency-inventory.json \
  --repository-root warpdotdev/docs=/workspace/docs \
  --repository-root warpdotdev/warp=/workspace/warp \
  --authorities /tmp/docs-consistency-authorities.json \
  --redirects /workspace/docs/vercel.json \
  --state-dir /tmp/docs-consistency-state \
  --source-commit "$(git rev-parse HEAD)" \
  --coverage complete \
  --model-identifier MODEL_ID \
  --model-calls MODEL_CALL_COUNT \
  --pages PAGE_COUNT \
  --characters CHARACTER_COUNT \
  --candidate-output /tmp/docs-consistency-candidates.json \
  --artifact-json /tmp/docs-consistency-run.json \
  --artifact-markdown /tmp/docs-consistency-run.md
```

The full artifact includes all active findings, lifecycle changes, suppressed
candidates, unverified candidates, backlog pages, coverage, source availability, and cost
counters. Every reportable finding
includes exact quotes and locations, qualifiers, rationale, likely authority and reason,
suggested resolution, run ID, and source commit.

Lifecycle is deterministic:

- a new identity is `new`;
- an unchanged identity and content fingerprint is `existing`;
- an existing identity with changed content is `changed`;
- a prior active identity absent from complete comparison scope is `resolved`;
- a resolved identity returning is `changed` with `reopened: true`.

Partial and blocked runs never resolve findings.

### 8. Validate and atomically persist state

```bash
python3 .agents/skills/docs_consistency_audit/scripts/audit_consistency.py validate-state \
  --state-dir /tmp/docs-consistency-state
```

The `run` command builds a temporary state tree, validates fingerprint integrity, and
replaces its target only after validation. It fsyncs the replacement, retains the prior
tree as a backup during installation, and restores the prior tree if replacement fails.
After that local transaction:

1. Check out or create `chore/docs-consistency-audit-state` from `origin/main`.
2. Replace only `.agents/state/docs_consistency_audit/`.
3. Prepend one compact entry to `.agents/logs/docs_consistency_audit_runs.md`.
4. Verify the manifest, finding index, and new log heading before staging.
5. Stage only `.agents/state/docs_consistency_audit/` and
   `.agents/logs/docs_consistency_audit_runs.md`.
6. Validate state again, commit, and push.
7. Verify the remote SHA matches the pushed commit.
8. Create the standing draft PR if absent; otherwise update the existing branch. Never
   create a second state PR.

If extraction, verification, validation, commit, push, or remote-SHA verification fails,
leave the prior branch authoritative, write the failure to run output, and report a
blocked run using the failure path below.

#### Failure reporting, including early exits

If any required step fails, stop extraction and comparison. Create a blocked artifact
even when the normal `run` command never produced one:

```bash
python3 .agents/skills/docs_consistency_audit/scripts/audit_consistency.py blocked-report \
  --run-id RUN_ID \
  --stage redirect-normalization \
  --code redirect-cycle \
  --state-dir STATE_WORKTREE/.agents/state/docs_consistency_audit \
  --pages 0 \
  --total-pages TOTAL_PAGES \
  --output /tmp/docs-consistency-run.json
```

Use the actual failed stage and matching code, not the example's values. Stages are
`preflight`, `inventory`, `redirect-normalization`, `authorities`, `extraction`,
`comparison`, and `state-persistence`. Codes are `redirect-cycle`, `source-unavailable`,
`state-unavailable`, `extraction-invalid`, `comparison-failed`,
`state-persistence-failed`, and `unknown`. Use `unknown` when the cause is unverified.
The helper maps codes to public-safe explanations and next actions; never put raw
exceptions, private evidence, or credentials in a report.

Pass `--state-dir` only for the authoritative state fetched in preflight, not a partial
local replacement. Omit it when state cannot be read; do not fall back to default-branch
state. Omit unknown page counts rather than supplying zero. The helper reads state but
does not modify it. Write its output outside the state directory. If reading state for
this report fails, regenerate without `--state-dir`; the message then says the saved
count is unknown.

Use this blocked artifact for step 9, including after a persistence failure. Do not post
the earlier comparison artifact as a successful result. Preserve prior findings and
receipts; no blocked run resolves a finding. Keep the blocker code, stage, known page
counts, and recommended action consistent in Slack, the run log, and final run output.

### 8.5. Plan and open batched draft fix PR (when eligible)

After step 8 persists audit state on `chore/docs-consistency-audit-state`, evaluate active
findings for bounded auto-fixes. Passing `--docs-root .` validates every candidate's cited
docs quotes against current `origin/main` before selection, skipping findings whose quoted
text changed (`stale_evidence_needs_reverification`) so auto-fix never stalls or edits stale
text. During step 7 (`run`), a vanished quote is never treated as proof that a contradiction
was fixed: unverified stale findings are retained with `needs_reverification: true`, and
active findings resolve on `partial` runs only with affirmative finding-level resolution
evidence (verified non-contradiction adjudication / `resolved_finding_ids`, or deterministic
deletion of every cited docs file — never merely because extraction emitted zero candidates,
and never on `blocked` runs).
Fix-PR failures must never corrupt or roll back the
already-persisted audit state.

1. List open PRs and existing remote fix branches:

```bash
GH_PAGER=cat gh pr list --repo warpdotdev/docs --state open --limit 100 \
  --json number,title,headRefName,body,files,url > /tmp/docs-open-prs.json
git ls-remote --heads origin 'refs/heads/factory/docs-consistency-fixes-*' \
  | awk '{print $2}' | python3 -c 'import json, sys; print(json.dumps([line.strip() for line in sys.stdin if line.strip()]))' \
  > /tmp/docs-remote-fix-branches.json
```

2. Run the deterministic fix planner:

```bash
python3 .agents/skills/docs_consistency_audit/scripts/audit_consistency.py plan-fixes \
  --state-dir STATE_WORKTREE/.agents/state/docs_consistency_audit \
  --authority-rules .agents/skills/docs_consistency_audit/references/authority_rules.json \
  --open-prs /tmp/docs-open-prs.json \
  --business-date YYYY-MM-DD \
  --existing-branches /tmp/docs-remote-fix-branches.json \
  --docs-root . \
  --max-findings 10 \
  --max-files 10 \
  --output /tmp/docs-consistency-fix-plan.json
```

3. If `selected_findings` is empty, write `/tmp/docs-consistency-fix-summary.json` with
   `status: "none"` (preserving `skipped_open_pr_count` and `deferred_by_cap_count`) and
   proceed to step 9.
4. If `selected_findings` is non-empty:
   - Create a clean temporary worktree off `origin/main` on `branch_name` from the plan.
   - Apply minimal, surgical edits for each selected finding grounded strictly in the
     verified public canonical or code authority, adhering to
     `.agents/references/compliance-claims-policy.md`. Never edit `/workspace/warp` or
     `/workspace/warp-server`. Never include private repository paths, symbols, hashes, or
     paraphrases in commits, PR bodies, or Slack messages.
   - Run all applicable docs validation checks on the edited files:
     - `python3 .agents/skills/style_lint/style_lint.py --changed`
     - `python3 .agents/skills/validate_ui_refs/validate_ui_refs.py --changed` when UI
       paths or Command Palette names were touched
     - `python3 .agents/skills/check_for_broken_links/check_links.py --internal-only`
       when links or headings changed
     - `npm run build` whenever any `.mdx` file was edited
     - `git diff --check`
     If validation fails for a specific finding's edit, revert that finding's edit,
     increment `failed_validation_count`, and rerun all applicable validation checks on
     the remaining edits before committing or pushing. If no valid edits remain after
     dropping failed edits, remove the temporary worktree, write
     `/tmp/docs-consistency-fix-summary.json` with `status: "failed"`,
     `failed_validation_count`, and a public-safe `error` (never `"none"`), and skip PR
     creation so step 9 reports the validation failure.
   - Commit only the edited `src/content/docs/` files (never state, logs, or `/tmp`
     artifacts) and push `branch_name`.
   - Build a PR body that lists every fixed `finding_id` (for deterministic deduplication
     on subsequent runs), the affected files, the public authority citations, the validation
     results, and the required `## Unverified claims` and `## Documentation risk` sections
     per `.agents/references/doc-quality-policy.md` (`finalize_pr_contract.py` /
     `check_pr_contract.py` and `check_pr_body.py`).
   - Open one **draft** PR with `--draft` titled
     `docs: fix consistency audit findings (YYYY-MM-DD)`, apply labels `factory:docs-factory`
     and `warpy-factory`, and verify with `gh pr view`. Never promote to ready-for-review
     and never merge.
   - Write `/tmp/docs-consistency-fix-summary.json` with `status: "opened"`, `pr_url`,
     `fixed_finding_ids`, `fixed_titles`, `skipped_open_pr_count`, `deferred_by_cap_count`,
     `failed_validation_count`, and `error: null`.
   - Remove the temporary fix worktree after pushing, leaving `/workspace/docs` clean.
5. If fix execution or PR creation fails, remove any temporary worktree, write
   `/tmp/docs-consistency-fix-summary.json` with `status: "failed"` and a public-safe
   `error` string, and continue to step 9 so the failure is reported without invalidating
   the persisted audit state.

### 9. Report only actionable changes

Post at most one top-level Slack message for:

- a new, changed, reopened, or resolved high-confidence finding;
- a high-severity medium-confidence finding needing policy review;
- a draft fix PR opened or a fix-PR failure in this run; or
- a blocked run.

Unchanged findings, low-confidence candidates, successful no-change runs with no fix PR,
and the inactive schedule guard do not post. The durable state and run log are their record.

Keep the message concise and scannable. Start with the outcome (`audit completed`,
`partial audit`, or `could not check docs`) without a boilerplate description or run UUID.
For completed and partial audits, show one summary line with non-zero change counts,
active total, and pages scanned (plus cached count when non-zero), followed by up to
three highest-severity changes with bold titles, compact tags (omitting default high
confidence), a word-boundary-truncated rationale, public page links, and an untruncated
recommended action (never truncated with `…`). Distinguish resolved findings and findings
already covered by the draft fix PR from work still needed, and always include an explicit
`*Action needed:*` line directing the human to review the draft fix PR (when opened) or
stating the exact untruncated decision or action needed (when no fix PR was opened).

For blocked runs, state the failed stage, known page coverage, blocker, saved-history
status (without presenting prior findings as reverified or replacing unknown counts with
zero), and next action. Partial runs note carried-forward findings that were not
rechecked and never resolve prior findings. Do not describe scanned pages as fully
audited pages.

Link to the draft fix PR (when opened), run details, and the standing state PR labeled as
`Audit history (state only, no docs fixes)` so it stays clearly distinct from a draft fix
PR without asking readers to merge it. Resolve the environment-correct run URL at
runtime. Never hard-code a Warp host, full quotes, or private source details.

Generate the one decision and payload:

```bash
python3 .agents/skills/docs_consistency_audit/scripts/audit_consistency.py notification \
  --artifact /tmp/docs-consistency-run.json \
  --run-url RUN_URL \
  --state-pr-url STATE_PR_URL \
  --fix-pr-url FIX_PR_URL \
  --fix-summary /tmp/docs-consistency-fix-summary.json \
  --output /tmp/docs-consistency-notification.json
```

Omit `--fix-pr-url` when no draft fix PR was opened. Call the connected Slack MCP once
only when `should_post` is true, using `message` verbatim with Slack mrkdwn formatting.
Use the same outcome and next action in the final run output. If posting fails, write the
message to run output and report the delivery failure. Do not retry in a way that can
duplicate the top-level message.

## Benchmark and rollout gate

Run:

```bash
python3 .agents/skills/docs_consistency_audit/scripts/audit_consistency.py benchmark \
  --output /tmp/docs-consistency-benchmark.json
```

The scorecard covers all 24 Falconer examples and negative controls for plan, operating
system, version, install method, legacy status, and intentional exceptions. Every
non-delegated case uses a pinned extraction fixture and immutable checked-in evidence
snippets. The benchmark verifies fixture, source, quote, line, and content fingerprints,
then passes the fixture through the same extraction-validation and adjudication interfaces
as an audit run. It must not derive evidence, claims, or verdicts from expected results.
The schedule must remain disabled until:

- all 24 examples pass the production inventory, extraction, exact-evidence validation,
  typed comparison, and context-adjudication path, or are delegated to their owning
  deterministic skill;
- invalid evidence, extraction failures, and incorrect adjudication make the gate fail;
- high-confidence precision is at least 90%;
- precision among all surfaced findings is at least 80%;
- there are no incorrect high-confidence security, privacy, or billing-policy
  conclusions;
- all negative controls pass;
- a human reviews the top 30 current-repo findings;
- three manual incremental audits show stable identities, no duplicate notifications,
  and correct lifecycle transitions; and
- a fresh environment fetches the bootstrap state branch.

Auto-fix guardrails and rollout supersede V1's four-week detection-only shadow mode; see
`specs/docs-consistency-audit-auto-fix/SPEC.md`.

## Verification

Run before changing the schedule:

```bash
python3 .agents/skills/docs_consistency_audit/scripts/test_audit_consistency.py
python3 .agents/skills/docs_consistency_audit/scripts/audit_consistency.py benchmark \
  --output /tmp/docs-consistency-benchmark.json
python3 .agents/skills/style_lint/style_lint.py --all --output /tmp/style-lint.json
python3 .agents/skills/validate_ui_refs/validate_ui_refs.py --all --output /tmp/ui-refs.json
python3 .agents/skills/missing_docs/scripts/test_audit_docs.py
git diff --check
```

Bootstrap twice against identical source commits. The second run must reuse every
unchanged claim shard, report no false lifecycle changes, and make no page-extraction
model calls. Then:

1. Change one fixture claim without changing its identity; verify `changed`.
2. Remove one fixture conflict from a complete run; verify `resolved`.
3. Repeat the removal with a required source unavailable; verify coverage is partial and
   the finding remains active.
4. Simulate a new high-confidence finding; verify the reporting decision produces one
   Slack payload.
5. Simulate only unchanged findings; verify no Slack payload is produced.

Record exact commands and outcomes in the standing state PR. Do not describe an
unavailable check as passing.

## Run log format

Prepend one entry after the file header:

```text
## YYYY-MM-DD — complete | partial | blocked
- Run: environment-correct URL or run ID
- Source commits: docs SHA; warp SHA; warp-server SHA
- Coverage: complete | partial | blocked; PAGES/TOTAL pages extracted | unknown
- Findings: NEW new; CHANGED changed; RESOLVED resolved; ACTIVE active | prior count unknown
- Suppressed: COUNT; expired: COUNT
- Cost: CHARACTERS characters; CANDIDATES candidates; MODEL_CALLS model calls
- Sources unavailable / blocker: none | public-safe source class, failed stage, code, and next action
- State PR: URL | unchanged | unavailable
- Fix PR: URL | none | failed
```

Keep the entry under 11 lines. For blocked runs, replace lifecycle counts with
`no new results; ACTIVE previously active, not rechecked` (or `prior count unknown`).
Never include secrets or private source details.
