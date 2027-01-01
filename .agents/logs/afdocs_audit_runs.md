# AFDocs audit run log

## 2027-01-01 — valid
- **Spec**: v0.6.0 — unweighted compatibility estimate; warnings count as half-passes
- **Score**: 96/100 (A) — native CLI supplied no score (`legacy_cli_score: null`).
- **Reliability**: complete sampled scan at 08:03:38 UTC; 50 of 437 sitemap doc pages sampled. Zero unexpected fetch errors, rate limiting, or discovery warnings; `bot-protection-interference` passed across 536 requests; `content-negotiation` passed 50/50 (100%); `markdown-url-support` passed 50/50 (100%); `llms-txt-links-resolve` passed 18/18 (100%). Complete sample, not an exhaustive site scan.
- **Checks**: 28 total — 25 pass, 1 fail, 0 warn, 2 skip
- **Failing check ids**: llms-txt-links-markdown
- **Allowlisted**: 0 whole fail/warn checks (`llms-txt-links-markdown` reports 15/18 Markdown/text links and 3 non-Markdown links: `/openapi.yaml` and `/openapi.json` match `references/known-exceptions.md`, while `/api/` is a 3rd non-Markdown link not listed under `llms-txt-links-markdown`). Both skipped checks (`section-header-quality`, `auth-alternative-access`) match `references/known-exceptions.md`.
- **Oz run**: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a2d043-4ad0-7d2c-a888-11fa7a232e63
- **Comparison**: No regression against the most recent complete comparable baseline (`2026-12-25 — valid` on `chore/afdocs-audit-log`: 96/100, `v0.6.0`, `unweighted compatibility estimate; warnings count as half-passes`, failing check `llms-txt-links-markdown`). Score is unchanged and no newly failing check ID appeared.
- **Remaining findings and dispositions**:
  - `llms-txt-links-markdown` (fail, 15/18 Markdown): `/api/` (`https://docs.warp.dev/api/`, HTTP 200 HTML; `/api.md` returns 404) is intentionally configured in `optionalLinks` in `astro.config.mjs` and asserted by `scripts/validate-llms-txt.mjs`; `src/pages/api.astro` is a standalone Scalar interactive API reference outside the Starlight Markdown pipeline, with `/openapi.yaml`, `/openapi.json`, and `/auth.md` linked beside it. Deferred (owner action: decide whether to accept `/api/` as an intentional HTML-only optional link in `llms.txt` or separately authorize a Markdown companion endpoint).
- **Interaction effects**: None reported (`[]`). Diagnostic effects do not add a score penalty.
- **Fixes**: None added this run; no genuine, safely repo-fixable code or docs defect was found, so `afdocs-fix` was not invoked. [Standing draft fixes PR #1161](https://github.com/warpdotdev/docs/pull/1161) on `afdocs-fixes` remains open pending review/merge (its target page `/support-and-community/privacy-and-security/secret-redaction/` was not in this week's 50-page sample, so `markdown-content-parity` passing 50/50 here does not imply PR #1161 is deployed or obsolete).
- **Validation**: Repo-local audit exited 0; report JSON parsed, all 28 statuses reconciled, and `/tmp/afdocs-report.json` retained as a run artifact. Read-only inspection performed for `astro.config.mjs`, `src/pages/api.astro`, `scripts/validate-llms-txt.mjs`, and live `/llms.txt`, `/api/`, `/api.md`, `/openapi.yaml`, and `/openapi.json`. No source/public-doc edits, so ordered repository build/typecheck/tests were not run. Trunk is not installed; no lint/format claimed.
- **Notes**: Node.js 24.0.0, npm 11.3.0, GitHub access, and Slack MCP verified. Merged `origin/main` into `chore/afdocs-audit-log` in an isolated log worktree without rebase/reset, staging only this log file. No public-doc, CDN/WAF, schedule, merge, or deployment changes. No Slack post needed (no regression, blocker, partial scan, or new urgent unresolved owner action).

## 2026-12-25 — valid
- **Spec**: v0.6.0 — unweighted compatibility estimate; warnings count as half-passes
- **Score**: 96/100 (A) — native CLI supplied no score (`legacy_cli_score: null`).
- **Reliability**: complete sampled scan at 08:03:42 UTC; 50 of 435 sitemap doc pages sampled. Zero unexpected fetch errors, rate limiting, or discovery warnings; `bot-protection-interference` passed across 536 requests; `content-negotiation` passed 50/50 (100%); `markdown-url-support` passed 50/50 (100%); `llms-txt-links-resolve` passed 18/18 (100%). Complete sample, not an exhaustive site scan.
- **Checks**: 28 total — 25 pass, 1 fail, 0 warn, 2 skip
- **Failing check ids**: llms-txt-links-markdown
- **Allowlisted**: 0 whole fail/warn checks (`llms-txt-links-markdown` reports 15/18 Markdown/text links and 3 non-Markdown links: `/openapi.yaml` and `/openapi.json` match `references/known-exceptions.md`, while `/api/` is a 3rd non-Markdown link not listed under `llms-txt-links-markdown`). Both skipped checks (`section-header-quality`, `auth-alternative-access`) match `references/known-exceptions.md`.
- **Oz run**: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a2ac36-c6fa-705a-b432-2d81e29436af
- **Comparison**: No regression against the most recent complete comparable baseline (`2026-12-18 — valid` on `chore/afdocs-audit-log`: 96/100, `v0.6.0`, `unweighted compatibility estimate; warnings count as half-passes`, failing check `llms-txt-links-markdown`). Score is unchanged and no newly failing check ID appeared.
- **Remaining findings and dispositions**:
  - `llms-txt-links-markdown` (fail, 15/18 Markdown): `/api/` (`https://docs.warp.dev/api/`, HTTP 200 HTML; `/api.md` returns 404) is intentionally configured in `optionalLinks` in `astro.config.mjs` and asserted by `scripts/validate-llms-txt.mjs`; `src/pages/api.astro` is a standalone Scalar interactive API reference outside the Starlight Markdown pipeline, with `/openapi.yaml`, `/openapi.json`, and `/auth.md` linked beside it. Deferred (owner action: decide whether to accept `/api/` as an intentional HTML-only optional link in `llms.txt` or separately authorize a Markdown companion endpoint).
- **Interaction effects**: None reported (`[]`). Diagnostic effects do not add a score penalty.
- **Fixes**: None added this run; no genuine, safely repo-fixable code or docs defect was found, so `afdocs-fix` was not invoked. [Standing draft fixes PR #1161](https://github.com/warpdotdev/docs/pull/1161) on `afdocs-fixes` remains open pending review/merge (its target page `/support-and-community/privacy-and-security/secret-redaction/` was not in this week's 50-page sample, so `markdown-content-parity` passing 50/50 here does not imply PR #1161 is deployed or obsolete).
- **Validation**: Repo-local audit exited 0; report JSON parsed, all 28 statuses reconciled, and `/tmp/afdocs-report.json` retained as a run artifact. Read-only inspection performed for `astro.config.mjs`, `src/pages/api.astro`, `scripts/validate-llms-txt.mjs`, and live `/llms.txt`, `/api/`, `/api.md`, `/openapi.yaml`, and `/openapi.json`. No source/public-doc edits, so ordered repository build/typecheck/tests were not run. Trunk is not installed; no lint/format claimed.
- **Notes**: Node.js 24.0.0, npm 11.3.0, GitHub access, and Slack MCP verified. Merged `origin/main` into `chore/afdocs-audit-log` in an isolated log worktree without rebase/reset, staging only this log file. No public-doc, CDN/WAF, schedule, merge, or deployment changes. No Slack post needed (no regression, blocker, partial scan, or new urgent unresolved owner action).

## 2026-12-18 — valid
- **Spec**: v0.6.0 — unweighted compatibility estimate; warnings count as half-passes
- **Score**: 96/100 (A) — native CLI supplied no score (`legacy_cli_score: null`).
- **Reliability**: complete sampled scan at 08:04:00 UTC; 50 of 437 discovered pages sampled (434 sitemap doc pages). Zero unexpected fetch errors, rate limiting, or discovery warnings; `bot-protection-interference` passed across 536 requests; `content-negotiation` passed 50/50 (100%); `markdown-url-support` passed 50/50 (100%); `llms-txt-links-resolve` passed 18/18 (100%). Complete sample, not an exhaustive site scan.
- **Checks**: 28 total — 25 pass, 1 fail, 0 warn, 2 skip
- **Failing check ids**: llms-txt-links-markdown
- **Allowlisted**: 0 whole fail/warn checks (`llms-txt-links-markdown` reports 15/18 Markdown/text links and 3 non-Markdown links: `/openapi.yaml` and `/openapi.json` match `references/known-exceptions.md`, while `/api/` is a 3rd non-Markdown link not listed under `llms-txt-links-markdown`). Both skipped checks (`section-header-quality`, `auth-alternative-access`) match `references/known-exceptions.md`.
- **Oz run**: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a2882a-42b5-7f1c-8895-bb45c3a64898
- **Comparison**: No regression against the most recent complete comparable baseline (`2026-12-11 — valid` on `chore/afdocs-audit-log`: 92/100, `v0.6.0`, `unweighted compatibility estimate; warnings count as half-passes`, failing check `llms-txt-links-markdown`). Score increased by 4 points (0 warnings in this sample; large pages such as `/factories/factory-as-code/`, `/changelog/2026/`, and `/open-source-licenses/` were not drawn in this 50-page sample), and no newly failing check ID appeared.
- **Remaining findings and dispositions**:
  - `llms-txt-links-markdown` (fail, 15/18 Markdown): `/api/` (`https://docs.warp.dev/api/`, HTTP 200 HTML; `/api.md` returns 404) is intentionally configured in `optionalLinks` in `astro.config.mjs` and asserted by `scripts/validate-llms-txt.mjs`; `src/pages/api.astro` is a standalone Scalar interactive API reference outside the Starlight Markdown pipeline, with `/openapi.yaml`, `/openapi.json`, and `/auth.md` linked beside it. Deferred (owner action: decide whether to accept `/api/` as an intentional HTML-only optional link in `llms.txt` or separately authorize a Markdown companion endpoint).
- **Interaction effects**: None reported (`[]`). Diagnostic effects do not add a score penalty.
- **Fixes**: None added this run; no genuine, safely repo-fixable code or docs defect was found, so `afdocs-fix` was not invoked. [Standing draft fixes PR #1161](https://github.com/warpdotdev/docs/pull/1161) on `afdocs-fixes` remains open pending review/merge (its target page `/support-and-community/privacy-and-security/secret-redaction/` was not in this week's 50-page sample, so `markdown-content-parity` passing 50/50 here does not imply PR #1161 is deployed or obsolete).
- **Validation**: Repo-local audit exited 0; report JSON parsed, all 28 statuses reconciled, and `/tmp/afdocs-report.json` retained as a run artifact. Read-only inspection performed for `astro.config.mjs`, `src/pages/api.astro`, `scripts/validate-llms-txt.mjs`, and live `/llms.txt`, `/api/`, and `/api.md`. No source/public-doc edits, so ordered repository build/typecheck/tests were not run. Trunk is not installed; no lint/format claimed.
- **Notes**: Node.js 24.0.0, npm 11.3.0, GitHub access, and Slack MCP verified. Merged `origin/main` into `chore/afdocs-audit-log` in an isolated log worktree without rebase/reset, staging only this log file. No public-doc, CDN/WAF, schedule, merge, or deployment changes. No Slack post needed (no regression, blocker, partial scan, or new urgent unresolved owner action).

## 2026-12-11 — valid
- **Spec**: v0.6.0 — unweighted compatibility estimate; warnings count as half-passes
- **Score**: 92/100 (A-) — native CLI supplied no score (`legacy_cli_score: null`).
- **Reliability**: complete sampled scan at 08:05:24 UTC; 50 of 435 discovered pages sampled (432 sitemap doc pages). Zero fetch errors, rate limiting, or discovery warnings; `bot-protection-interference` passed across 536 requests; `content-negotiation` passed 50/50 (100%); `llms-txt-links-resolve` passed 18/18 (100%). Complete sample, not an exhaustive site scan.
- **Checks**: 28 total — 23 pass, 1 fail, 2 warn, 2 skip
- **Failing check ids**: llms-txt-links-markdown
- **Allowlisted**: 0 whole fail/warn checks (`llms-txt-links-markdown` reports 15/18 Markdown/text links and 3 non-Markdown links: `/openapi.yaml` and `/openapi.json` match `references/known-exceptions.md`, while `/api/` is a newly added 3rd non-Markdown link not listed under `llms-txt-links-markdown`).
- **Oz run**: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a2641d-beaf-7b8b-bdb9-7b571b9dc0c2
- **Comparison**: No regression against the most recent complete comparable baseline (`2026-12-04 — valid` on `chore/afdocs-audit-log`: 92/100, `v0.6.0`, `unweighted compatibility estimate; warnings count as half-passes`, failing check `llms-txt-links-markdown`). Score is unchanged and no newly failing check ID appeared.
- **Remaining findings and dispositions**:
  - `llms-txt-links-markdown` (fail, 15/18 Markdown): `/api/` (`https://docs.warp.dev/api/`, HTTP 200 HTML; `/api.md` returns 404) was intentionally added to `optionalLinks` in `astro.config.mjs` by PR #1145 (`ff0f6d03`) and is asserted by `scripts/validate-llms-txt.mjs`; `src/pages/api.astro` is a standalone Scalar interactive API reference outside the Starlight Markdown pipeline, with `/openapi.yaml` and `/openapi.json` linked immediately below it. Deferred (owner action: decide whether to accept `/api/` as an intentional HTML-only optional link in `llms.txt` or separately authorize a Markdown companion endpoint).
  - `page-size-markdown` (warn, 1/50): `/factories/factory-as-code/` served `.md` is 76,031 chars (1,281 lines, 66 H1–H3 headings) versus 75,583-byte source `src/content/docs/factories/factory-as-code.mdx` (1,359 lines) — ~1:1 source-to-Markdown ratio with no generator bloat or duplicated payloads. Deferred as an intentionally comprehensive reference page (owner action: accept the 50K–100K warning or separately authorize an editorial split).
  - `page-size-html` (warn, 2/50): `/factories/factory-as-code/` (423,268 HTML → 91,472 converted chars; 76,031 served `.md`) and `/changelog/2025/` (228,042 HTML → 55,535 converted chars; 43,287-byte source, 44,643 served `.md`, passing `page-size-markdown`). The excess over `.md` is shared Starlight layout chrome. Deferred as a non-auto-fixable editorial/layout concern (owner action: accept shared-chrome HTML size risk or separately authorize a layout change).
- **Interaction effects**: `dynamic-content-rendered-statically` observed across `page-size-markdown` and `page-size-html`. Diagnostic only; no additional score penalty.
- **Fixes**: None added this run; no genuine, safely repo-fixable code or docs defect was found, so `afdocs-fix` was not invoked. [Standing draft fixes PR #1161](https://github.com/warpdotdev/docs/pull/1161) on `afdocs-fixes` remains open pending review/merge (its target page `/support-and-community/privacy-and-security/secret-redaction/` was not in this week's 50-page sample, so `markdown-content-parity` passing 50/50 here does not imply PR #1161 is deployed or obsolete).
- **Validation**: Repo-local audit exited 0; report JSON parsed, all 28 statuses reconciled, and `/tmp/afdocs-report.json` retained as a run artifact. Read-only inspection performed for `astro.config.mjs`, `src/pages/api.astro`, `scripts/validate-llms-txt.mjs`, `src/content/docs/factories/factory-as-code.mdx`, `src/content/docs/changelog/2025.mdx`, and live `/llms.txt`, `/api/`, `/api.md`, and `/factories/factory-as-code.md`. No source/public-doc edits, so ordered repository build/typecheck/tests were not run. Trunk is not installed; no lint/format claimed.
- **Notes**: Node.js 24.0.0, npm 11.3.0, GitHub access, and Slack MCP verified. Merged `origin/main` into `chore/afdocs-audit-log` in an isolated log worktree without rebase/reset, staging only this log file. No public-doc, CDN/WAF, schedule, merge, or deployment changes. No Slack post needed (no regression, blocker, partial scan, or urgent unresolved owner action).

## 2026-12-04 — valid
- **Spec**: v0.6.0 — unweighted compatibility estimate; warnings count as half-passes
- **Score**: 92/100 (A-) — native CLI supplied no score (`legacy_cli_score: null`).
- **Reliability**: complete sampled scan at 08:03:44 UTC; 50 of 435 discovered pages sampled (432 sitemap doc pages). Zero fetch errors, rate limiting, or discovery warnings; `bot-protection-interference` passed across 532 requests; `content-negotiation` passed 50/50 (100%); `llms-txt-links-resolve` passed 17/17 (100%). Complete sample, not an exhaustive site scan.
- **Checks**: 28 total — 23 pass, 1 fail, 2 warn, 2 skip
- **Failing check ids**: llms-txt-links-markdown
- **Allowlisted**: 1 (`llms-txt-links-markdown` — 15/17 Markdown/text links; the 2 non-Markdown links are the intentional OpenAPI specs `/openapi.yaml` and `/openapi.json`, matching `references/known-exceptions.md`).
- **Oz run**: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a24011-3b56-784d-a40d-b57b926bc5e9
- **Comparison**: No regression comparison. The latest complete valid entry (2026-11-13, 90/100) used `native afdocs CLI score` (incompatible score method), and 2026-11-27 / 2026-11-20 were `partial`. This run establishes the first complete valid baseline for `v0.6.0 — unweighted compatibility estimate; warnings count as half-passes`.
- **Remaining warnings and dispositions**: `markdown-content-parity` warns on `/support-and-community/privacy-and-security/secret-redaction/` (18%, 6/34 missing segments). Root cause diagnosed in `src/integrations/docs-markdown-integration.js`: `turndown-plugin-gfm` leaves `|` unescaped inside GFM table cells (splitting 5 regex rows across extra columns) and emits single-tilde strikethrough (`~text~`) instead of GFM double-tilde (`~~text~~`); fixed in standing draft PR #1161 on `afdocs-fixes`. `page-size-html` warns on `/terminal/settings/all-settings/` (262,178 HTML → 58,381 converted; monitored in `known-exceptions.md`), `/changelog/2025/` (217,298 → 57,883), and `/support-and-community/plans-and-billing/pricing-faqs/` (223,827 → 56,557); all three served `.md` twins are under 45 KB (43.5 KB, 44.9 KB, 37.1 KB) and `page-size-markdown` passed 50/50, confirming the extra 13–19 KB is shared Starlight chrome. Deferred as a non-auto-fixable editorial/layout concern (owner action: accept shared-chrome HTML size risk or separately authorize a layout change).
- **Interaction effects**: `dynamic-content-rendered-statically` observed across `page-size-html` and `markdown-content-parity`. Diagnostic only; no additional score penalty.
- **Fixes**: [Standing draft fixes PR #1161](https://github.com/warpdotdev/docs/pull/1161) on `afdocs-fixes` escapes `|` and collapses newlines in GFM table cells, emits `~~text~~` strikethrough, and adds a unit regression test. Pending review/merge; no deployed score improvement claimed.
- **Validation**: Repo-local audit exited 0; report JSON parsed, all 28 statuses reconciled, and `/tmp/afdocs-report.json` retained as a run artifact. For PR #1161: `npm run test:docs-markdown` (new test failed before fix; 17/17 pass after), `npm run typecheck` (0 errors, 7 hints), `npm run test:heading-vars` (5/5), `npm run build` (431 Markdown twins), `npm run test:heading-tocs` (3,827 entries / 433 HTML files), `npm run test:homepage-json-ld`, `npm run test:markdown-twins`, internal links (5,639 checked, 0 broken), and direct inspection of built `secret-redaction.md`. Trunk is not installed; no lint/format claimed.
- **Notes**: Node.js 24.0.0, npm 11.3.0, GitHub access, and Slack MCP verified. Remote `chore/afdocs-audit-log` branch was absent; created from `origin/main` in an isolated log worktree staging only this log file. No public-doc, CDN/WAF, schedule, merge, or deployment changes. No Slack post needed (first complete baseline for this score method; no regression, blocker, or unresolved urgent action).

## 2026-11-27 — partial
- **Spec**: v0.6.0 — unweighted compatibility estimate; warnings count as half-passes
- **Score**: 87/100 (B+) — partial-sample observation only; excluded from regression comparisons and future baselines. The native CLI supplied no score; no legacy score is available.
- **Reliability**: partial (`fetch-or-discovery-errors`), audit timestamp 08:02:30 UTC. The 50-page sample includes `/openapi.yaml`; `llms-txt-directive-md` records one fetch error, "No markdown version available," for that machine-readable specification. Bot protection passed across 533 requests with zero challenges, stalled bodies, blocked responses, failed requests, or network fetch errors. The report identifies 435 discovered pages and 432 sitemap doc pages. This is not a clean or complete audit.
- **Checks**: 28 total — 21 pass, 2 fail, 3 warn, 2 skip
- **Failing check ids**: llms-txt-links-markdown, page-size-html
- **Allowlisted**: 0 whole fail/warn checks. The known `llms-txt-links-markdown` exception covers the two intentional OpenAPI YAML/JSON links, but this run also flags a third non-Markdown target, `/retrieve?q=`; the check therefore remains unresolved. The OpenAPI sampling size/directive observations and `/support-and-community/plans-and-billing/pricing-faqs/` HTML size warning are not listed exceptions and have not been silently allowlisted.
- **Oz run**: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a21c04-b917-7456-8b41-56c68f875d4b
- **Comparison**: No regression comparison. The latest complete valid entry is 2026-11-13 at 17:45:28 UTC (90/100, v0.6.0, native afdocs CLI score). Its score method is incompatible with this estimate, and this scan is partial independently. Partial, blocked, legacy, and compatibility entries cannot establish a native-score regression baseline.
- **Remaining failures and dispositions**: `llms-txt-links-markdown` reports 14/17 Markdown links, three classified as HTML, and zero Markdown alternatives; preserve the two OpenAPI links and resolve the `/retrieve?q=` link's representation/discovery rather than manufacturing Markdown variants. `page-size-html` flags `/openapi.yaml` (0 HTML chars, 547,384 converted chars, fail) due to non-HTML sampling contamination, and warns on `/support-and-community/plans-and-billing/pricing-faqs/` (222,168 HTML chars → 56,419 converted chars). Both are deferred by the partial-scan reliability gate.
- **Remaining warnings and dispositions**: `llms-txt-links-resolve` reports HTTP 400 for `https://docs.warp.dev/retrieve?q=` (16/17 resolve); `astro.config.mjs` advertises that empty-query optional link while `validateRetrieveQuery` intentionally rejects empty queries (docs owner action: provide a usable discovery target or separate the parameterized endpoint from fetchable document links). `llms-txt-directive-html` finds a directive on 49/50 targets, missing only `/openapi.yaml`, which intentionally serves YAML (audit-tooling owner action: investigate non-HTML specification sampling and missing-Markdown error accounting before obtaining a complete scan). `markdown-content-parity` warns on `/factories/blueprints/routes/` (8%, 5/59 missing segments); source inspection of `src/content/docs/factories/blueprints/routes.mdx` confirms all five are Expressive Code `title="..."` attributes on fenced YAML blocks. Deferred by the partial-scan reliability gate.
- **Interaction effects**: `dynamic-content-rendered-statically` observed across `markdown-content-parity` and `page-size-html`. Diagnostic only; no additional score penalty.
- **Fixes**: None attempted; `afdocs-fix` was not read or invoked because the audit is partial. No open standing `afdocs-fixes` PR or remote branch existed when checked. Reliability restoration and a complete audit are required before authorized bounded repairs.
- **Validation**: Required repo-local audit command exited 0; report JSON parsed, all 28 statuses reconciled with the summary, and `/tmp/afdocs-report.json` retained as a run artifact. Read-only source inspection performed for `src/content/docs/factories/blueprints/routes.mdx` and `astro.config.mjs`. No source/public-doc edits, so ordered repository build/typecheck/tests were not run. Trunk is not installed; no lint or formatting success claimed.
- **Notes**: Node.js 24.0.0, npm 11.3.0, GitHub repository access, and connected Slack MCP verified. Remote `chore/afdocs-audit-log` branch confirmed absent; created from current `origin/main` in an isolated log worktree with all prior entries preserved. Only this log file is staged. `content-negotiation` passed 49/49. One actionable partial-scan Slack notification is eligible, subject to a full-UTC-day paginated history check in `#growth-docs` before sending.

## 2026-11-20 — partial
- **Spec**: v0.6.0 — unweighted compatibility estimate; warnings count as half-passes
- **Score**: 88/100 (B+) — partial-sample observation only; excluded from regression comparisons and future baselines. The native CLI supplied no score; no legacy score is available.
- **Reliability**: partial (`fetch-or-discovery-errors`), audit timestamp 08:02:10 UTC. The 50-page sample includes `/openapi.yaml`; `llms-txt-directive-md` records one fetch error, "No markdown version available," for that machine-readable specification. Bot protection passed across 533 requests with zero challenges, stalled bodies, blocked responses, failed requests, or network fetch errors. The report identifies 430 discovered targets and 427 sitemap doc pages. This is not a clean or complete audit.
- **Checks**: 28 total — 22 pass, 2 fail, 2 warn, 2 skip
- **Failing check ids**: llms-txt-links-markdown, page-size-html
- **Allowlisted**: 0 whole fail/warn checks. The known `llms-txt-links-markdown` exception covers two intentional OpenAPI YAML/JSON links, but this run flags a third non-Markdown target, `/retrieve?q=`; the check therefore remains unresolved. The OpenAPI sampling size/directive observations are not listed exceptions and have not been silently allowlisted.
- **Oz run**: https://staging.warp.dev/conversation/5e30d3ab-43fa-4696-b532-56d07d724086
- **Comparison**: No regression comparison. The latest complete entry is 2026-11-13 at 17:45:28 UTC, 90/100, v0.6.0, native afdocs CLI score. Its score method is incompatible with this estimate, and this scan is partial independently. No complete comparable estimate baseline exists in the retained history. Partial, blocked, legacy, and compatibility estimates cannot establish a native-score baseline.
- **Remaining failures and dispositions**: `llms-txt-links-markdown` reports 14/17 Markdown links, three classified as HTML, and no Markdown alternatives; preserve the two specification links and investigate the retrieval link's representation/discovery rather than manufacturing Markdown variants. `page-size-html` reports `/openapi.yaml` as 547,384 converted characters with zero HTML characters; its headline's 209K HTML maximum is from a different sample member. This indicates non-HTML sampling/classification contamination, not evidence that a public-doc page needs splitting. Both are deferred by the partial-scan reliability gate.
- **Remaining warnings and dispositions**: `llms-txt-links-resolve` reports HTTP 400 for `https://docs.warp.dev/retrieve?q=` (16/17 resolve). `astro.config.mjs` advertises that empty-query optional link; `validateRetrieveQuery` in `src/lib/kapa-agent-retrieval.js` intentionally rejects empty questions with HTTP 400. Docs owner action: provide a usable discovery target or clearly separate the parameterized endpoint from fetchable document links, preserving the endpoint's input validation. `llms-txt-directive-html` finds a directive on 49/50 targets, missing only on `/openapi.yaml`; `src/pages/openapi.yaml.ts` intentionally serves `text/yaml`, so do not add HTML boilerplate to the specification. Audit-tooling owner action: investigate document-target classification and the missing-Markdown error accounting before obtaining a complete audit. No changes to source, generated content, or exceptions on this partial scan.
- **Interaction effects**: None reported. Diagnostic effects do not add a score penalty.
- **Fixes**: None attempted; `afdocs-fix` was not read or invoked because the audit is partial. No open standing fixes PR or remote `afdocs-fixes` branch existed when checked. Reliability restoration and a complete audit are required before authorized bounded repairs and regression tests on the single standing fixes draft PR. Do not treat this log-only outcome as completion of a successful audit-and-fix run.
- **Validation**: Required repo-local audit command exited 0; original report JSON parsed, all 28 statuses reconciled with the summary, and original JSON plus the exact exit-code receipt retained as run artifacts. Read affected source and retained response diagnostics only; no fresh sample substituted for the affected URLs. No public-doc/source fixes, so ordered repository build/typecheck/tests and content-link checks were not run. Trunk is not installed; no lint or formatting success claimed. Log validation consists of prior-entry preservation, log-only staged diff, and whitespace checks; commit and push verification are recorded in run output.
- **Notes**: Node.js 24.0.0, npm 11.3.0, GitHub repository access, and connected Slack MCP channel access verified. Fetch of `chore/afdocs-audit-log` reported a missing remote ref; a successful remote-head query confirmed it absent. Read current `main` history before writing and created the standing branch from current `origin/main` in an isolated log worktree; all prior entries preserved. Only this log is staged. No CDN/WAF, public-doc, standalone schedule, merge, or deployment changes. One actionable partial-scan notification is eligible, subject to a full-UTC-day paginated Slack history check immediately before sending; delivery or deduplication receipt is recorded in run output.

## 2026-11-13 — valid
- **Spec**: v0.6.0 — native afdocs CLI score
- **Score**: 90/100 (A-)
- **Reliability**: complete sampled scan at 17:45:28 UTC; 50 of 420 discovered pages sampled. All reported fetch-error, rate-limit, and discovery-warning counts are zero. Bot protection passed across 531 native requests. This is a complete sample, not an exhaustive site audit.
- **Checks**: 28 total — 23 pass, 2 fail, 1 warn, 2 skip
- **Failing check ids**: llms-txt-links-markdown, content-negotiation
- **Allowlisted**: 2 checks: the two intentional OpenAPI YAML/JSON links among 16 tested links, and Vercel static content negotiation (0/50 Accept requests return Markdown; explicit `.md` URLs pass 50/50). No new exceptions added.
- **Oz run**: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a1d3eb-afa8-7435-8a67-9dc5a744342b
- **Comparison**: No new regression against the most recent complete comparable entry on the standing branch, today's 08:02:42 UTC sample: same 90/100 score, v0.6.0, native score method, and failing IDs. Its earlier comparison with November 6 remains unchanged. Partial, blocked, legacy, and compatibility results remain excluded from native-score comparisons and baselines.
- **Remaining**: One `page-size-html` warning check affects `/changelog/2025/` (215,513 HTML characters convert to 57,745) and `/support-and-community/plans-and-billing/pricing-faqs/` (212,405 convert to 53,857). Neither URL is explicitly allowlisted.
- **Diagnosis**: Four bounded live requests confirmed HTTP 200 HTML and `text/markdown` variants. AFDocs article-only conversion is 47,942/39,696 characters, below 50K; served Markdown is 44,468/35,214, matching the repo converter's lengths. Whole-HTML conversion includes shared chrome and navigation that the article/Markdown paths exclude. No missing-content or generator defect was established; changing the layout or splitting content is not an automatic remedy.
- **Interaction effects**: None reported; diagnostics do not add a score penalty.
- **Fixes**: [Standing draft fixes PR #1033](https://github.com/warpdotdev/docs/pull/1033) corrects console provenance, labels missing-CLI-score estimates honestly, avoids clean wording for partial scans, and aligns both repo skills with authorized weekly remediation. Scoring weights are unchanged. [Factory-config draft PR #36](https://github.com/warpdotdev/docs-factory-config/pull/36) requires diagnosis and bounded fixes for eligible failures, warnings, and audit-tooling defects even without a new regression, baseline, or release; each remaining finding needs a fix, existing pending fix, or evidence-based owner action. Pending review/merge/apply; not claimed live.
- **Owner action**: Review both drafts and run Trunk in an equipped environment. Decide whether to accept shared-chrome HTML size risk or separately authorize a layout change. No public-doc rewrites, page splitting, exception expansion, CDN/WAF changes, standalone schedule changes, PR merges, or deployments.
- **Validation**: Required live audit exited 0; JSON parsed and all 28 statuses reconciled; retained JSON, exit receipt, and page diagnostics as run artifacts. Final targeted audit tests: 12 passed; provenance and partial-wording regressions were demonstrated failing before their fixes. Ordered repo checks passed: typecheck (zero errors/warnings, seven hints), heading vars, build, heading TOCs (3,592 entries/419 HTML files), homepage JSON-LD. Internal links: 4,951 checked, none broken. PR-body/quality-contract and whitespace checks passed.
- **Verification limits**: `npm run lint` and `npm run fmt` failed because Trunk is unavailable; no lint/format success claimed. Install warned about Node-engine requirements and an existing patch-version mismatch; build retained deprecation, large-chunk, empty-i18n, and `/404` route-conflict warnings. Bundled factory validation exited 1 because its collector omits six tracked stage prompts; resubmitting the same tree with those referenced files included returned zero diagnostics from the authoritative v1alpha2 parser. State-dependent apply checks were not run; there are no deferred aliases. No scheduled behavioral evaluation or post-deployment score improvement is claimed.
- **Notes**: Node 24.0.0, npm 11.3.0, GitHub and connected Slack MCP verified. Both main and standing-branch logs were fetched/read before writing; preserved all prior entries. Merged current main into an isolated standing log worktree without rebase/reset; the missing editor was handled with a noninteractive merge commit. Only this log is staged in the follow-up log commit. Continue in the existing [November 13 Slack thread](https://app.slack.com/archives/C09BVK0PL3Y/p1794557115872609); no second same-day top-level audit summary.

## 2026-11-13 — valid
- **Spec**: v0.6.0 — native afdocs CLI score
- **Score**: 90/100 (A-)
- **Reliability**: complete sampled scan at 08:02:42 UTC; 50 of 420 discovered pages sampled. All reported fetch-error, rate-limit, and discovery-warning counts are zero. Bot protection passed across 531 native requests, with no challenges, stalled bodies, blocked responses, or failed requests. This is a complete sample, not an exhaustive audit of every page.
- **Checks**: 28 total — 23 pass, 2 fail, 1 warn, 2 skip
- **Failing check ids**: llms-txt-links-markdown, content-negotiation
- **Allowlisted**: 2 checks. `llms-txt-links-markdown` flags the two intentional OpenAPI YAML/JSON links among 16 tested links; machine-readable specifications do not need Markdown variants. `content-negotiation` reflects Vercel's static-serving limitation (0/50 Accept-header requests returned Markdown); explicit `.md` URLs passed 50/50. No hosting-policy or representation changes are needed for these exceptions.
- **Oz run**: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a1d3eb-afa8-7435-8a67-9dc5a744342b
- **Comparison**: Score-drop regression against the most recent complete comparable entry, 2026-11-06: 92/100, v0.6.0, native afdocs CLI score. Score decreased by 2; no newly failing check IDs. The additional warning is sample-dependent page size, not a demonstrated content change. Partial, blocked, legacy, and compatibility entries are excluded from this native-score comparison and its future baselines.
- **Remaining**: One warning, `page-size-html`, on `/changelog/2025/`: 215,513 HTML characters convert to 57,745 characters, above the 50,000-character warning threshold and below the 100,000-character failure threshold. The known-exception reference explicitly names `/changelog/2026/`, not this archive; the exception has not been silently expanded.
- **Interaction effects**: None reported. Diagnostic effects do not add a score penalty.
- **Owner action**: Review whether the 2025 changelog's size warrants an explicit accepted exception. No automatic splitting, redesign, or rewriting of this historical archive. No understood, bounded repo-fixable finding remains, so `afdocs-fix` was not read or invoked.
- **Validation**: Required repo-local audit command exited 0; retained report JSON parsed and all 28 statuses reconciled with its summary. Full original check diagnostics and the exit-code receipt are retained as run artifacts. No source fixes were made, so the ordered public-doc build/test suite was not run. Trunk is unavailable; no lint or formatting success is claimed.
- **Notes**: Node.js 24.0.0, npm 11.3.0, GitHub repository access, and connected Slack MCP channel access verified. The attempted standing-branch fetch reported a missing ref; a successful remote-head query confirmed the branch absent, and the current-main log and open-PR lookup were read before writing. Created the standing branch from current `main` in an isolated log worktree, preserving all prior entries. Only this log is staged. No public-doc, CDN/WAF, standalone schedule, merge, or deployment changes. One actionable regression notification is eligible, subject to a full-UTC-day Slack history check and same-title deduplication; delivery is recorded in run output.

## 2026-11-06 — valid
- **Spec**: v0.6.0 — native afdocs CLI score
- **Score**: 92/100 (A-)
- **Reliability**: complete sampled scan at 20:39:18 UTC; 50 of 409 discovered pages sampled. All reported fetch-error, rate-limit, and discovery-warning counts are zero. Bot protection passed across 531 native requests, with no challenges, stalled bodies, blocked responses, or failed requests. This is a complete sample, not an exhaustive audit of every page.
- **Checks**: 28 total — 24 pass, 2 fail, 0 warn, 2 skip
- **Failing check ids**: llms-txt-links-markdown, content-negotiation
- **Allowlisted**: 2 checks. `llms-txt-links-markdown` flags the intentional OpenAPI YAML/JSON links; both specifications independently returned HTTP 200 with their correct non-HTML representations. `content-negotiation` reflects Vercel's static-serving limitation (0/50 Accept-header requests returned Markdown); explicit `.md` URLs remain available. Leave these intentional representations and hosting policy unchanged.
- **Oz run**: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a1afdf-2bbd-7170-be33-a472a9910d31
- **Comparison**: No regression against the most recent complete comparable entry, 2026-10-30: 90/100, v0.6.0, native afdocs CLI score. Score increased by 2; no newly failing check IDs. The baseline's afdocs 0.22.2 annotation is a CLI-version annotation, not a different score method. Today's earlier 85/100 partial result and all partial, blocked, legacy, or compatibility entries are excluded from comparisons and baselines.
- **Post-merge verification**: [PR #1001](https://github.com/warpdotdev/docs/pull/1001) merged at 20:33:00 UTC as `fbae46c127bb94efcba120384d21e2f1631d42e7`. GitHub reports a successful deployment labeled Production at 20:35:22 UTC. Direct requests to `https://docs.warp.dev` independently verify the deployed behavior: all 14 advertised agent aggregates return HTTP 200, retain canonical documentation links, and exclude `/404/`; the root index retains its small/full links and 12 custom sets. Homepage and normal documentation Markdown remain cleaned with the llms directive. `/404/`, `/404.md`, `/404.md.html`, `/404/index.md`, and a deliberately nonexistent path return real HTML HTTP 404 responses, not raw MDX.
- **Findings**: No remaining fail/warn findings after the two known exceptions. HTML and Markdown directives, `.md` support, parity, and link portability pass for all 50 sampled pages. No warning or diagnostic interaction effects. The passing coverage check retains an intentional licenses-page omission and five out-of-sitemap references (two OpenAPI specifications and three references to a legacy environment URL) in its diagnostics. Earlier size/parity observations were not reproduced in this different sample; this does not prove every previously observed page was fixed.
- **Validation**: Required repo-local audit command exited 0; report JSON parsed and all 28 statuses reconciled with its summary. Retained report, actual exit receipt, deployment evidence, 22-request live smoke evidence, and two exception probes. No source changes or public-doc build/test suite were needed for this log-only update. Trunk is unavailable; no lint/format success is claimed.
- **Notes**: Node.js 24.0.0, npm 11.3.0, GitHub access, and connected Slack MCP access verified. Read current main and the existing standing log branch before writing; merged main into an isolated log worktree without rebasing or resetting. All prior entries preserved. No afdocs-fix invocation, public-doc changes, CDN/WAF changes, standalone schedule changes, merge, or deployment performed by this verification run. Routine top-level audit notification suppressed; answer the explicit test request only in its existing Slack thread.

## 2026-11-06 — partial
- **Spec**: v0.6.0 — native afdocs CLI score
- **Score**: 85/100 (B) — partial-sample observation only; excluded from regression comparisons and future baselines.
- **Reliability**: partial (`fetch-or-discovery-errors`); 50 of 410 discovered pages sampled, 49 compared for parity. `/404/` returned HTTP 404, reported as one fetch error in each of `llms-txt-directive-html` and `markdown-content-parity`. Bot protection passed across 532 requests, with no challenges, stalled bodies, blocked responses, or network fetch errors reported by that check.
- **Checks**: 28 total — 20 pass, 2 fail, 4 warn, 2 skip
- **Failing check ids**: llms-txt-links-markdown, content-negotiation
- **Allowlisted**: 3 checks: intentional OpenAPI YAML/JSON links; Vercel static content negotiation; the parity warning's three Mermaid segments, verified present in served Markdown after bracket unescaping. The failed `/404/` fetch is not allowlisted.
- **Oz run**: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a1afdf-2bbd-7170-be33-a472a9910d31
- **Comparison**: The latest complete comparable entry is 2026-10-30, 90/100, v0.6.0, native afdocs CLI score (its afdocs 0.22.2 annotation identifies the CLI version, not a different score method). This partial run is not compared against it and does not replace it. Partial, blocked, legacy, and compatibility entries remain excluded from native-score baselines.
- **Findings**: Three remaining warning observations: `llms-txt-directive-md` finds directives on 49/50 pages, missing on `/404.md`; `markdown-link-portability` flags the root-relative `/` link on that same error page; `page-size-html` flags `/support-and-community/plans-and-billing/pricing-faqs/` at 53,874 converted characters from 211,904 HTML characters, outside the listed long-page exceptions. `markdown-content-parity` warns at 7% on `/factories/how-factories-work/`; all three flagged Mermaid segments are present after Markdown unescaping. Additional unscored parity diagnostics record 48 HTML versus 19 Markdown table items on `/agents/capabilities/slash-commands/`, and two file-tree segments on `/factories/use-cases/production-incident-resolution/`; these are observations requiring verification, not established regressions.
- **Interaction effects**: `dynamic-content-rendered-statically` groups the page-size and parity signals. Diagnostic only; no additional score penalty.
- **Owner action**: Investigate why the 404 page entered documentation sampling and obtain a complete scan before remediation. Reassess the retained warning and unscored parity observations after reliability is restored. No `afdocs-fix` invocation or automatic remediation on this partial scan.
- **Validation**: Required repo-local audit command exited 0; report JSON parsed successfully and retained as `afdocs-report.json` in this run's artifacts. Two bounded diagnostic fetches verified the OpenAPI links and Mermaid escaping exception; they do not make the original scan complete. Public-doc validation commands were not run because this change records the run only. Trunk is not installed; no lint or formatting success is claimed.
- **Notes**: Node.js 24.0.0, npm 11.3.0, GitHub repository access, and connected Slack MCP channel access verified. The standing remote log branch was confirmed absent; this branch was created from current `main` with all prior entries preserved. Isolated log worktree; no public-doc, CDN/WAF, schedule, merge, or deployment changes. Actionable-only Slack reporting is subject to the full-day same-title deduplication check.

## 2026-10-30 — valid
- **Spec**: v0.6.0 — native afdocs CLI score (afdocs 0.22.2)
- **Score**: 90/100 (A-)
- **Reliability**: complete sampled scan at 18:25:49 UTC; 50 of 410 discovered pages, zero reported fetch errors, rate limiting, or discovery warnings. Bot protection passed across 531 native requests. Sanitized trace contains 532 requests including preflight: 481 HTTP 200 and 51 expected discovery/nonexistent-path HTTP 404 responses.
- **Checks**: 28 total — 23 pass, 2 fail, 1 warn, 2 skip
- **Failing check ids**: llms-txt-links-markdown, content-negotiation
- **Allowlisted**: 2 checks (intentional OpenAPI YAML/JSON links; Vercel static content negotiation). The parity warning includes one verified bracket-escaping false-positive page, but remains genuine because another page loses content.
- **Oz run**: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a18bd2-a7f7-75f6-8696-cbaadf4198f4
- **Comparison**: No regression against the most recent complete comparable entry, the first 2026-10-23 entry on this standing branch: 90/100, same spec, score method, and failing IDs. The morning's partial result and all partial, blocked, legacy, or compatibility entries are excluded from native-score comparisons.
- **Findings**: markdown-content-parity warns on two pages (6% each). `/factories/infrastructure-and-security/` retains all five flagged Mermaid segments after bracket unescaping. `/agents/capabilities/rules/` genuinely omits the project file tree and all three AGENTS.md example comments: the Markdown sanitizer removes Starlight's search-excluded file-tree component. No diagnostic interaction effects.
- **Fixes**: [Draft AFDocs fixes PR #972](https://github.com/warpdotdev/docs/pull/972), on the sole standing `afdocs-fixes` branch, preserves the file tree and original check diagnostics and marks reported fetch/discovery errors as partial without changing scoring. Captured production HTML reconversion and built Markdown retain all three examples. No public prose, WAF/CDN policy, page splitting, deployment, merge, or standalone schedule changes.
- **Validation**: 20 targeted tests passed; three new regression tests failed before the fix. Ordered repository checks passed: typecheck (zero errors, seven hints), heading vars, build, heading TOCs, homepage JSON-LD. Internal links: 4,624 checked, zero broken. `git diff --check` passed. `npm run lint` and `npm run fmt` could not run because Trunk is absent. Install warned about Babel's newer Node requirement and an existing patch-version mismatch; build warned about large chunks, empty i18n, and the /404 route conflict. No lint success or post-deployment audit score is claimed.
- **Notes**: Repo-local audit exited 0; native CLI exited 1 for its two expected failing checks. Wrapper report, full native JSON, sanitized request trace, and locally reprocessed diagnostic report retained as run artifacts. A temporary preload captured diagnostics without changing requests or scoring. Node 24, npm 11, GitHub, and connected Slack MCP verified. The morning's failed-fetch URL and five warning-page identities were discarded by the old wrapper and cannot be reconstructed; this different sample did not reproduce those warnings and does not prove them fixed. Prior log entries remain unchanged. Follow-up belongs in the [existing Slack thread](https://app.slack.com/archives/C09BVK0PL3Y/p1793347474837599), not a second same-day top-level summary. Trunk verification and review of the draft fix remain owner actions.

## 2026-10-30 — partial
- **Spec**: v0.6.0 — native afdocs CLI score
- **Score**: 83/100 (B) — partial-sample observation only; excluded from regression comparisons and future baselines.
- **Reliability**: partial operational assessment. The wrapper reports scan_reliability=complete and no bot-protection interference across 532 requests, but llms-txt-directive-html and markdown-content-parity each disclose one failed fetch.
- **Checks**: 28 total — 19 pass, 2 fail, 5 warn, 2 skip
- **Failing check ids**: llms-txt-links-markdown, content-negotiation
- **Allowlisted**: 2 (llms-txt-links-markdown, content-negotiation)
- **Oz run**: https://staging.warp.dev/conversation/9fbf36f3-2de6-4bde-bff6-94f64c87f0a6
- **Notes**: Audit command exited 0; afdocs-report.json retained as a run artifact. Most recent comparable complete baseline is the first 2026-10-23 entry on this standing branch (native v0.6.0); this partial run is not compared against it. Partial, blocked, legacy, and compatibility results cannot establish a native-score regression baseline. Both failures match known exceptions: intentional OpenAPI YAML/JSON links and Vercel static content negotiation. Five remaining warning observations: llms-txt-directive-md (49/50 directives); page-size-markdown (1/50, max 60K characters); page-size-html (2/50, max 258K HTML converting to 66K markdown); markdown-link-portability (1/50 with a root-relative link); embedded-data-serialization (1/50, a 634-row table occupying 84% of 66K converted characters). Affected URLs and fetch error details are absent from the wrapper report, so long-page exceptions cannot be confirmed and these warnings remain observations pending reliable diagnosis. Diagnostic interaction dynamic-content-rendered-statically groups the size and serialization warnings; it is not an additional scored failure. Owner action: identify the failed HTML fetch and affected warning pages, then obtain a complete scan before remediation. No afdocs-fix invocation, automatic fixes, page splitting, CDN/WAF changes, or standalone schedule changes. Node.js 24, npm 11, GitHub access, and connected Slack MCP channel access verified. Existing log history preserved in an isolated worktree. Public-doc validation suite not run because this is a log-only change; Trunk is not installed.

## 2026-10-23 — valid
- **Spec**: v0.6.0 — native afdocs CLI score
- **Score**: 90/100 (A-)
- **Reliability**: complete; no bot-protection interference across 531 requests.
- **Checks**: 28 total — 23 pass, 2 fail, 1 warn, 2 skip
- **Failing check ids**: llms-txt-links-markdown, content-negotiation
- **Allowlisted**: 3 (llms-txt-links-markdown, content-negotiation, markdown-content-parity)
- **Oz run**: https://staging.warp.dev/conversation/2e199e33-8236-4eeb-8f4e-1f9db5b02cbc
- **Notes**: Audit command exited 0; report retained as a run artifact (afdocs-report.json). Comparable baseline is the earlier complete 2026-10-23 entry on this standing branch, 92/100 with the same spec and native score method. Score decreased by 2 points, meeting the score-drop regression rule; no newly failing check IDs. The additional warning is minor markdown/HTML parity differences on 1/50 sampled pages, matching the documented escaping/sampling exception; the wrapper does not retain the affected page details. Both failures match known exceptions: intentional OpenAPI YAML/JSON links and Vercel static content negotiation. No remaining repo-fixable findings; afdocs-fix not invoked. No diagnostic interaction effects. Partial, blocked, legacy, and compatibility entries excluded from this native-score comparison. Node.js 24, npm, GitHub access, and connected Slack MCP channel access verified. Earlier unmerged entry preserved; no CDN/WAF changes, public-doc edits, or standalone schedule changes.

## 2026-10-23 — valid
- **Spec**: v0.6.0 — native afdocs CLI score
- **Score**: 92/100 (A-)
- **Checks**: 28 total — 24 pass, 2 fail, 0 warn
- **Failing check ids**: llms-txt-links-markdown, content-negotiation
- **Allowlisted**: 2
- **Oz run**: https://platform.warp.dev/runs/01a167c6-317a-74b9-a39f-efdd414f1efa
- **Notes**: Complete scan. Both failures allowlisted (OpenAPI YAML/JSON links in llms.txt; Vercel static hosting cannot honor Accept: text/markdown). No remaining fixable issues; afdocs-fix skipped. Score up from 83/100 on 2026-10-09 (page-size-html no longer failing). No regression.

Written by the `afdocs-audit` skill on every scheduled run — clean, regressed, or blocked.

This log serves two purposes:

1. **Regression baseline.** The skill compares each run's score and failing-check set against the most recent entry marked `valid`. Entries marked `blocked` are skipped for comparison: a Vercel Firewall challenge makes every check a false positive, so its score is an artifact rather than a measurement.
2. **Proof a quiet run happened.** The skill only posts to Slack on a regression or a blocked audit, so a clean run is silent. This log is what distinguishes "ran, nothing to report" from "did not run."

Newest entries first. Prepend, do not append.

Entry format:

```markdown
## YYYY-MM-DD — [valid | blocked]
- **Score**: N/100 (grade)
- **Checks**: N total — N pass, N fail, N warn
- **Failing check ids**: comma-separated list, or "none"
- **Allowlisted**: N
- **Oz run**: [URL]
- **Notes**: [anything unusual]
```

For a `blocked` run, omit the score line rather than recording the meaningless value.

---

## 2026-10-09 — valid
- **Spec**: v0.6.0 — native afdocs CLI score
- **Score**: 83/100 (B)
- **Checks**: 28 total — 20 pass, 3 fail, 3 warn, 2 skip
- **Failing check ids**: llms-txt-links-markdown, content-negotiation, page-size-html
- **Allowlisted**: 3 (llms-txt-links-markdown, content-negotiation, page-size-html)
- **Oz run**: https://platform.warp.dev/runs/01a11fad-29bf-7edf-9f65-8dd3b4aa4c6e
- **Notes**: Complete scan (scan_reliability=complete; bot-protection-interference passed across 530 requests). Score unchanged vs 2026-10-02 baseline (83/100). Failing set is a subset of the prior baseline (embedded-data-serialization no longer failing this sample). All three failures match known-exceptions.md. Warnings: llms-txt-directive-html/md 48/49 sampling noise; markdown-link-portability 1/49 root-relative. No fixable remaining issues; skipped afdocs-fix.

## 2026-10-02 — valid
- **Spec**: v0.6.0 — native afdocs CLI score
- **Score**: 83/100 (B)
- **Checks**: 28 total — 21 pass, 4 fail, 1 warn, 2 skip
- **Failing check ids**: llms-txt-links-markdown, content-negotiation, page-size-html, embedded-data-serialization
- **Allowlisted**: 3 (llms-txt-links-markdown, content-negotiation, page-size-html)
- **Oz run**: https://platform.warp.dev/runs/01a0fba0-a688-70c6-9eaf-4e5e172c1da1
- **Notes**: First complete v0.6 scan with native CLI score method; establishes new regression baseline (prior 2026-09-18/09-25 were partial/unweighted). scan_reliability=complete; bot-protection-interference passed (534 requests). Remaining non-auto-fixable: embedded-data-serialization (1/50 sample; ~139K JSON blob dominating converted content — design/IA, not docs-repo fix). page-size-html matches known intentionally-long pages. Warning llms-txt-directive-html 49/50 sampling noise. Interaction effect: dynamic-content-rendered-statically (diagnostic). No fixable remaining issues; skipped afdocs-fix.

## 2026-09-25 — partial
- **Spec**: v0.6.0 — unweighted compatibility estimate; warnings count as half-passes
- **Score**: 86/100 (B)
- **Checks**: 28 total — 21 pass, 3 fail, 1 warn, 3 skip
- **Failing check ids**: llms-txt-links-markdown, content-negotiation, bot-protection-interference
- **Allowlisted**: 3 (llms-txt-links-markdown, content-negotiation, markdown-content-parity)
- **Oz run**: https://platform.warp.dev/runs/01a0d794-224a-7de1-ad20-3fdf3c3ae441
- **Notes**: bot-protection-interference 8/16 sustained fetches hit challenge pages (scan_reliability=partial); legacy_cli_score=88/100; no remaining fixable docs-repo issues; interaction effect bot-protection-degrading-scan-reliability observed. Score omitted from regression comparison because scan was partial.

## 2026-09-18 — partial
- **Spec**: v0.6.0 — unweighted compatibility estimate; warnings count as half-passes
- **Score**: 76/100 (C) — partial sample; do not use for regression baseline
- **Checks**: 28 total — 18 pass, 5 fail, 2 warn, 3 skip
- **Failing check ids**: llms-txt-links-markdown, content-negotiation, page-size-html, markdown-content-parity, bot-protection-interference
- **Allowlisted**: 4 (llms-txt-links-markdown, content-negotiation, page-size-html, markdown-content-parity)
- **Oz run**: https://platform.warp.dev/runs/01a0b387-9dec-7160-9308-7c2e24e86df5
- **Notes**: scan_reliability=partial (bot-protection-interference 8/16 sustained fetches hit challenge pages). legacy_cli_score=79/100. Prior valid baseline 2026-09-11 was legacy 23-check (86/100); this is first v0.6 compatibility log entry and establishes a new baseline once a complete scan succeeds. Remaining genuine: bot-protection (WAF, out of repo). Fixable warn markdown-link-portability addressed in PR #763 (afdocs-fixes). llms-txt-directive-html 49/50 sampling noise. Interaction effects: bot-protection-degrading-scan-reliability, dynamic-content-rendered-statically.

## 2026-09-11 — valid
- **Score**: 86/100 (B)
- **Checks**: 23 total — 18 pass, 3 fail, 0 warn
- **Failing check ids**: llms-txt-links-markdown, content-negotiation, markdown-content-parity
- **Allowlisted**: 3
- **Oz run**: https://oz.warp.dev/runs/01a08f7b-1b0e-73ce-8962-f1327cd1c71b
- **Notes**: Score up from 83/100 (2026-09-04). All three failures match known-exceptions.md (OpenAPI links in llms.txt; Vercel static Accept negotiation; Turndown escaping parity on 1/50 sampled pages). markdown-content-parity moved warn→fail due to sampling; not a genuine regression. No remaining fixable issues; skipped afdocs-fix.

## 2026-09-04 — valid
- **Score**: 83/100 (B)
- **Checks**: 23 total — 16 pass, 2 fail, 3 warn
- **Failing check ids**: llms-txt-links-markdown, content-negotiation
- **Allowlisted**: 5
- **Oz run**: https://oz.warp.dev/runs/01a06b6e-9cba-7348-9467-9a7f8189886c
- **Notes**: Score down from 86/100 (2026-08-28) due to sampling: page-size-markdown, page-size-html, and markdown-content-parity warned this run (all allowlisted). Failing set unchanged (OpenAPI links in llms.txt; Vercel static Accept negotiation). No genuine remaining issues; skipped afdocs-fix.

## 2026-08-28 — valid
- **Score**: 86/100 (B)
- **Checks**: 23 total — 17 pass, 2 fail, 2 warn
- **Failing check ids**: llms-txt-links-markdown, content-negotiation
- **Allowlisted**: 4
- **Oz run**: https://oz.warp.dev/runs/01a04762-139a-7f02-8a22-28c574a00654
- **Notes**: Score up from 76/100 (2026-08-21). Both failures and both warnings match known-exceptions.md (OpenAPI links in llms.txt; Vercel static Accept negotiation; Turndown escaping parity; 1/50 sampled md page missing directive — sampling noise, /api.md has no Starlight md variant by design). No genuine remaining issues; skipped afdocs-fix. markdown-url-support 50/50. page-size checks passed this sample.

## 2026-08-21 — valid
- **Score**: 76/100 (C)
- **Checks**: 23 total — 15 pass, 4 fail, 2 warn
- **Failing check ids**: llms-txt-links-markdown, content-negotiation, page-size-html, markdown-content-parity
- **Allowlisted**: 4
- **Oz run**: https://oz.warp.dev/runs/01a02355-8faa-7396-9e54-e49391c8fb53
- **Notes**: All 4 failures match known-exceptions.md. Warnings: llms-txt-directive-html (48/49; 1 failed to fetch), llms-txt-directive-md (47/48; 2 no markdown). No genuine fixable site issues; first logged baseline on chore/afdocs-audit-log. markdown-url-support 100% (49/49). llms.txt coverage 100% of 377 sitemap pages.
