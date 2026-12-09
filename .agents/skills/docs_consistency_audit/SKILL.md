---
name: docs_consistency_audit
description: >-
  Audit Warp's current public docs for semantic contradictions, stale factual claims,
  conflicting plan or billing rules, security or privacy inconsistencies, CLI and API
  drift, and competing canonical explanations. Use for a manual consistency audit, the
  Monday/Wednesday/Friday scheduled audit, Falconer benchmark validation, or lifecycle
  checks for new, changed, existing, reopened, and resolved findings. This skill detects
  and reports issues only; it never edits docs or opens fix pull requests.
---

# Docs consistency audit

Find conflicting factual claims without sending the full docs corpus to one prompt.
Deterministic code owns inventory, normalization, blocking, authority selection,
fingerprints, lifecycle, and state. Model reasoning is limited to bounded claim
extraction and unresolved semantic adjudication.

## Detection-only boundary

V1 does not edit public docs or open fix pull requests. Do not apply a finding even when
it looks mechanical. Existing skills retain their ownership:

- Exact terminology and style findings go to `style_lint`.
- Settings paths and Command Palette names go to `validate_ui_refs`.
- Surface coverage and code-surface extraction go to `missing_docs`.
- Broken links and redirect gaps go to `check_for_broken_links` or
  `weekly-404-monitor`.
- Public OpenAPI drift is reported to the server workflow owner through
  `.agents/references/openapi-publication.md`; this audit never publishes a spec.

Record delegated findings in the run artifact. Do not duplicate them as consistency
findings.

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

### 9. Report only actionable changes

Post at most one top-level Slack message for:

- a new, changed, reopened, or resolved high-confidence finding;
- a high-severity medium-confidence finding needing policy review; or
- a blocked run.

Unchanged findings, low-confidence candidates, successful no-change runs, and the
inactive schedule guard do not post. The durable state and run log are their record.

The message starts with the outcome: audit completed, partial audit, or could not check
docs. It explains that this audit detects conflicting or stale claims without editing
docs. For completed and partial audits, include counts for new, changed, resolved, and
unchanged active findings, plus up to three highest-severity changes with a brief
conflict explanation, public page links, and the action or human review needed.
Distinguish resolved findings from work still needed.

For blocked runs, explain the failed stage, blocker, known page coverage, and next
action. State that no new results are available; label prior findings as saved history,
not reverified results. Missing failure or coverage details are unknown, not evidence
of zero findings or a successful check. Partial runs also name carried-forward findings
that were not rechecked. Do not describe extracted pages as fully audited pages.

Link to run details and saved findings and audit history. Explain that the standing
draft PR contains audit state, not documentation fixes; do not ask readers to merge it.
Resolve the environment-correct run URL at runtime. Never hard-code a Warp host or put
the run UUID in the headline. Do not include full quotes or private source details.

Generate the one decision and payload:

```bash
python3 .agents/skills/docs_consistency_audit/scripts/audit_consistency.py notification \
  --artifact /tmp/docs-consistency-run.json \
  --run-url RUN_URL \
  --state-pr-url STATE_PR_URL \
  --output /tmp/docs-consistency-notification.json
```

Call the connected Slack MCP once only when `should_post` is true, using `message`
verbatim with Slack mrkdwn formatting. Use the same outcome and next action in the final
run output. If posting fails, write the message to run output and report the delivery
failure. Do not retry in a way that can duplicate the top-level message.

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

Keep detection-only shadow mode for four weeks after activation.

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
```

Keep the entry under 10 lines. For blocked runs, replace lifecycle counts with
`no new results; ACTIVE previously active, not rechecked` (or `prior count unknown`).
Never include secrets or private source details.
