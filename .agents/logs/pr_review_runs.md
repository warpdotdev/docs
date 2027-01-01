# PR review run log

New entries are written by the `improve-drafting-skills` outer loop during its monthly feedback collector step. Most recent entry first.

This is a human-readable audit trail of `review-docs-pr` runs on agent-authored PRs. It is **not** written directly by `review-docs-pr` — that skill emits `[SIGNAL:pr-review]` markers to stdout. The outer loop reads those markers from Oz run artifacts and appends entries here as part of its Step A collection.

**Format**:
```markdown

## 2026-09-01 — collector scan (improve-drafting-skills monthly)

- Source: GitHub API human reviews/comments on agent-authored merged PRs (oz-agent / warp-agent commits), past ~30 days through 2026-09-01
- New human feedback records appended: 171 (review_comment + review_verdict; bots filtered; injection filter ran, discarded=0)
- PRs sampled: #526, #527, #528, #529, #530, #531, #539, #546, #548, #549, #563, #566, #569, #572, #577, #578, #582, #588, #590, #595, #596, #603, #605, #606, #608, #609, #612, #614, #619, #627, #629, #630, #631, #639, #641, #643, #644, #645, #646, #647... (44 total)
- Category counts (new batch): general=113, code_fence=24, terminology=7, content_structure=5, frontmatter=4, link_quality=4, heading_specificity=3, list_format=3, missing_media=2, settings_path=2, video_embed=1, action_first=1, ui_label_accuracy=1, vague_wording=1
- Oz run SIGNAL markers: none found in drafting/review skill runs this window (`draft_*`/`review-docs-pr`/`style_lint` returned 0 runs; `missing_docs`=2, `improve-drafting-skills` prior runs had no `[SIGNAL:]` markers)
- Actionable gaps selected for skill edits: ui_field_label_quotes (non-clickable labels), drafting_brevity_cut_again

## 2026-08-06 · improve-drafting-skills collector

- **Branch**: chore/drafting-signal-logs
- **Skill used**: improve-drafting-skills
- **Agent-related content PRs scanned**: 55
- **Fresh human feedback records**: 353 (new appended: 22)
- **Tagged skill-feedback**: 3
- **Top issue categories**: general (258), settings_path (17), content_structure (16), missing_media (11), link_quality (9), list_format (9), terminology (8), frontmatter (7)
- **Oz run signals (style-lint/pr-review markers)**: 0 parseable in sampled drafting runs
- **Notes**: Prior open improve PRs #450/#454/#468 and merged #478 already cover structure/callout/settings/media/frontmatter/list/link/ui patterns. New actionable gaps: vague_wording, action_first_instructions.

## 2026-08-04 — collector scan (no [SIGNAL:pr-review] markers)

- **Branch**: n/a
- **Skill used**: improve-drafting-skills feedback collector
- **Critical**: 0 · **Important**: 0 · **Suggestions**: 0 · **Nits**: 0
- **Top issue categories**: none (0 `[SIGNAL:pr-review]` / `[SIGNAL:style-lint]` markers found in title-matched Oz runs from `oz run list -L 100`; inner-loop markers still sparse)
- **Oz run**: collector-only for monthly improve-drafting-skills on 2026-08-04

## YYYY-MM-DD — PR #NNN [Approve | Approve with nits | Request changes]
- **Branch**: docs/branch-name
- **Skill used**: draft_feature_doc
- **Critical**: 0 · **Important**: 2 · **Suggestions**: 4 · **Nits**: 1
- **Top issue categories**: header_case (2), list_format (1), missing_frontmatter_description (1)
- **Oz run**: [run URL]
```

---

## 2027-01-01 — monthly drafting improvement (partial coverage; no change)

- Frozen window: `[2026-12-02T15:00:00Z, 2027-01-01T15:00:00Z)`; 1 collection invocation, exit 2 (partial coverage).
- GitHub: 176 merged PRs scanned, 171 agent-related candidates. 82 verified human review comments/verdicts across 21 PRs (82 new appended after `source_id` deduplication; 0 duplicates skipped; 0 prior rows in window; 0 ambiguous boundary-day rows; 80 `general`, 2 `frontmatter` on PR #1216, 0 explicit tags). Human-edit scan: 2,593 merge noise, 7 agent-assisted, 38 unresolved attribution (0 verified human edits).
- Selected environment (`AWrdAM0xtGJxGatKSZ9Y5E`, Docs Factory V2): 793 runs, 782 conversations retrieved, 11 unavailable. 5 other staging docs environments checked: 0 runs; `buzz` (`qDewDp082oqhaq7ZJd6LJI`) had 1 unrelated blocked orchestration run. Historical production run history remains inaccessible from this staging sandbox (not zero findings).
- Automated signals: 7 accepted records (3 `[SIGNAL:pr-review]` GitHub Approve reviews on PRs #1152/#1153/#1154 and 4 `[SIGNAL:style-lint]` run records on PRs #1156/#1184/#1204/#1244), all with empty finding categories.
- Actionable improvements: none (0 patterns met thresholds; minimum 2 actionable patterns required; missing coverage never lowers thresholds). No `docs/improve-drafting-skills` PR created.
- Evidence: `drafting/2027-01-01-coverage.json`, `drafting/2027-01-01-automated-observations.jsonl`, `drafting/2027-01-01-outcome.json`.
- Legacy standalone schedule (`LziMazxr8KQWQGL4lz14NC`) untouched; retirement remains a separate human gate.
- Run: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a2d1c3-cfa7-7ca6-b226-661116f3f7fd

## 2026-12-01 — monthly drafting improvement (partial coverage; 2 patterns addressed)

- Frozen window: `[2026-11-01T15:00:00Z, 2026-12-01T15:00:00Z)`; 1 collection invocation, exit 2 (partial coverage).
- GitHub: 132 merged PRs scanned, 130 agent-related candidates. 401 verified human review comments/verdicts across 33 PRs (360 new appended after `source_id` deduplication; 41 duplicates skipped; 400 `general`, 1 `terminology`, 0 explicit tags). Human-edit scan: 1,365 merge noise, 16 agent-assisted, 85 unresolved attribution (0 verified human edits).
- Selected environment (`AWrdAM0xtGJxGatKSZ9Y5E`, Docs Factory V2): 582 runs, 579 conversations retrieved, 3 unavailable. 6 other staging docs environments checked: 0 runs. Historical production run history remains inaccessible from this staging sandbox (not zero findings).
- Automated signals: 29 verified `[SIGNAL:style-lint]` records (0 `[SIGNAL:pr-review]` markers). Top recurring checks: `unrecognized-term` (26 runs/24 PRs), `factory-proper-noun` (17 runs/16 PRs), `screenshot-width` (9 runs/7 PRs), `header-case` (5 runs/3 PRs), `tone-buzzword` (4 runs/3 PRs).
- Actionable improvements (draft PR #1125 on `docs/improve-drafting-skills`, 2 files touched): added `factory-proper-noun` and `screenshot-width` guidance to `.agents/skills/draft_docs/SKILL.md` and `.agents/templates/feature-doc.md`. Identical-input `style_lint.py` fixture dropped from 3 issues to 0.
- Evidence: `drafting/2026-12-01-coverage.json`, `drafting/2026-12-01-automated-observations.jsonl`, `drafting/2026-12-01-outcome.json`.
- Legacy standalone schedule (`LziMazxr8KQWQGL4lz14NC`) untouched; retirement remains a separate human gate.
- Run: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a2321e-ae09-7ef8-ab4b-fe1b0a4dbbfb

## 2026-11-01 — authorized November human-edit correction (source recovery complete; attribution partial)

- Same frozen window and task: `[2026-10-02T15:00:00Z, 2026-11-01T15:00:00Z)`. Initial collection 1 + authorized corrective collection 1 = 2 total; this is not another monthly catch-up.
- Reconciled all 1,519 original unique edit identities: 1,459 multi-parent merge projections excluded, 2 explicitly agent-assisted, and 58 unresolved human origin. No original identity is missing. These exclusions no longer mean the patches were unavailable.
- The expanded first-agent-baseline scan recovered 96 actual parent-to-commit file diffs across 50 ordinary commits and 15 PRs: 86 complete, 10 truncated. All retain immutable links and blob/patch hashes; 9 are agent-assisted and 87 have unresolved authorship. The remaining 2,472 projections belong to 59 merge commits.
- Inspected 13 real before/after samples, including task-title changes, a narrower encryption claim, removed reference prose, and explicit agent-coauthored changes. A signed suggestion proves matching content, not human origin. All are retained as candidate observations, not confirmed human corrections or quality improvements.
- Appended zero human-edit rows; all 2,531 prior feedback rows and the initial dated snapshots remain byte-identical. The provisional suggestion-based classification was removed during offline review, with collection and analysis versions recorded separately.
- No safely actionable targeted patterns meet the existing requirements. No editorial improvement PR or baseline/identical-input editorial evaluation was manufactured. Thresholds and the three-file improvement cap remain unchanged.
- Coverage remains partial: 13 candidate PRs lack an identifiable agent baseline, 10 patches are truncated, independent human origin is unresolved, and production-history/other-environment access was not restored. The production 401 and staging lookup 404 remain separate from GitHub source recovery.
- Evidence: `drafting/2026-11-01-correction-v2-{coverage,outcome}.json`, `drafting/2026-11-01-correction-v2-human-edit-evidence.jsonl`, `drafting/2026-11-01-correction-v2-merge-commits.jsonl`, and `drafting/2026-11-01-correction-v2-source-reconciliation.jsonl`. The initial entry below is preserved as history, not the current analysis.
- No Slack message, merge, deployment, factory apply, schedule activation, or legacy-schedule retirement occurred.

## 2026-11-01 — November catch-up (blocked partial; no editorial change)

- Frozen window: `[2026-10-02T15:00:00Z, 2026-11-01T15:00:00Z)`; exactly one collection invocation, exit 2. No retry or recollection.
- GitHub: 134 merged PRs scanned, 125 agent-related candidates. Appended 157 retained human reviews/comments on 23 PRs; all untagged/general. Excluded 1,519 human-edit projections because merge-parent provenance was not retained.
- Selected environment: 453 runs; 447 conversation retrievals and 6 unavailable. Other environments and historical production runs remain uncovered; production access returned 401, not zero findings.
- Automated observations: 85 projected records (55 GitHub review, 30 run), all excluded from analysis because collection predates provenance hardening. Preserved as excluded data, not actionable findings. Missing timestamps may have been silently excluded by that collector version.
- Offline attribution correction: quarantined 12 agent-authored human-account rows (10 explicit implementation updates and 2 generated review signals); none count as human or trusted automated evidence.
- Decision: zero safely actionable targeted patterns; no improvement PR and no editorial skill/template changes. Thresholds were not lowered. This is a blocked-partial outcome, not evidence that drafting needs no improvements.
- Evidence: `drafting/2026-11-01-coverage.json`, `drafting/2026-11-01-automated-observations.jsonl`, and `drafting/2026-11-01-outcome.json`. Prior log bytes preserved; duplicates excluded by source ID.
- No Slack notification, live schedule change, factory apply, or scorer-based self-improvement. The standalone schedule remains unchanged; next attempt 2026-12-01 at 15:00 UTC. Human activation and later retirement are separate gates.
- Run: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a1986a-2045-732c-96e6-21a8d7a09104

## 2026-10-01 — collector scan (improve-drafting-skills monthly)

- Source: GitHub API human reviews/comments/edits on agent-authored merged PRs (warpy-factory / warp-agent / warp-factories), past ~30 days through 2026-10-01; Oz `[SIGNAL:pr-review]` markers from 24 succeeded review-docs-pr runs
- New human feedback records appended: 806 (bots filtered including warp-for-oss; injection discarded=0)
- PRs sampled (agent-authored merged): 100 recent merged listed; agentish subset used for collection
- Category counts (new batch): general=258, skill_guidance=173, terminology=117, template_structure=57, callout=41, header_case=35, tone=34, doc_quality_contract=23, ui_formatting=20, image=15, settings_path=12, frontmatter=9
- Oz run SIGNAL markers: 24 `[SIGNAL:pr-review]` parsed (style-lint markers: 0); verdicts {'Approve': 9, 'Approve with nits': 8, 'Request changes': 7}; top_categories {'compression-contract': 6, 'clarity': 2, 'technical-accuracy': 2, 'technical-claim-verification': 1, 'link_quality': 1, 'content-duplication': 1, 'content-organization': 1, 'duplicate-content-risk': 1}
- Actionable gaps selected for skill edits: plain_language_define_show_example, compression_contract_enforcement, orientation_media_placement

## 2026-08-05 — collector scan (no [SIGNAL:pr-review] markers)

- **Branch**: n/a
- **Skill used**: improve-drafting-skills feedback collector
- **Critical**: 0 · **Important**: 0 · **Suggestions**: 0 · **Nits**: 0
- **Top issue categories**: none (0 `[SIGNAL:pr-review]` / `[SIGNAL:style-lint]` markers found in title-matched Oz runs from `oz run list --limit 100`; pagination/cursor not available on this CLI build; inner-loop markers still sparse)
- **Oz run**: collector-only for monthly improve-drafting-skills on 2026-08-05
- **Human feedback collected**: 218 new review_comment/review_verdict records appended to `human_review_feedback.jsonl` from agent-coauthored merged PRs

## 2026-08-03 — collector scan (no [SIGNAL:pr-review] markers)
- **Branch**: n/a
- **Skill used**: improve-drafting-skills feedback collector
- **Critical**: 0 · **Important**: 0 · **Suggestions**: 0 · **Nits**: 0
- **Top issue categories**: none (0 markers across drafting-related Oz runs in the last 30 days)
- **Oz run**: collector-only; style-lint/pr-review inner-loop markers still absent

---
