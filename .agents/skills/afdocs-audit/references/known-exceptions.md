# AFDocs Known Exceptions

This file lists checks from the afdocs-audit skill that may flag as warnings or failures but are expected and intentional. When reporting audit results, classify these as "Allowlisted" rather than "Remaining."

## content-negotiation

**Expected status**: pass
**Reason**: Header negotiation used to fail because Vercel serves pre-rendered HTML before `vercel.json` rewrites and Astro middleware. Production now installs a native Build Output API routing middleware (`markdown-negotiation`) in `postbuild`, which runs before the filesystem handler and rewrites eligible doc paths to their `.md` variants when `Accept`/`User-Agent` asks for markdown.
**Mitigation**: Direct `.md` URLs, `<link rel="alternate" type="text/markdown">`, and llms.txt remain available as explicit discovery paths.
**Action**: None. If this check fails again, verify `npm run build` emitted `.vercel/output/functions/markdown-negotiation.func` and that the route sits before the filesystem handler (`npm run test:markdown-negotiation-routes`).

## content-start-position

**Expected status**: fail or warn
**Reason**: Sampled pages may have content starting past 50% of the HTML output. This is inherent to Starlight's layout — sidebar navigation, header markup, and JavaScript/CSS precede the `<main>` content area.
**Mitigation**: The llms.txt directive, `<link rel="alternate" type="text/markdown">` in `<head>`, and `Accept: text/markdown` content negotiation middleware all steer agents to the clean markdown version, bypassing the HTML boilerplate entirely.
**Action**: No fix needed. This is a structural property of Starlight sites.

## markdown-content-parity

**Expected status**: warn or fail (varies by sample; a single flagged page can tip the check to fail)
**Reason**: False positive. The "missing" segments are numbered heading text like "2. Tabbed File Viewer" where Turndown correctly escapes the period (`### 2\. Tabbed File Viewer`) to prevent markdown parsers from interpreting it as a list item. The content IS present in the markdown — the AFDocs checker's text comparison doesn't account for markdown escaping. The specific page(s) flagged vary run to run because AFDocs samples a subset of pages.
**Affected pages** (as of 2026-05-05):
- `/platform/triggers/scheduled-agents-quickstart/` — step headings
- `/platform/integrations/github-actions/` — numbered use case headings
- `/support-and-community/troubleshooting-and-support/troubleshooting-login-issues/` — URLs with special chars
- `/agents/cli/oz-cli/quickstart/` — optional step headings
- `/guides/getting-started/welcome-to-warp/` — numbered section headings
- `/terminal/editor/vim/` — "See Vim docs:" link text
- `/guides/getting-started/10-coding-features-you-should-know/` — numbered feature headings
**Action**: No fix needed. Content is intact.

## llms-txt-links-markdown

**Expected status**: fail
**Reason**: False positive. The llms.txt file links to `openapi.yaml` and `openapi.json` (the Warp Platform API OpenAPI spec) in its Optional section. The `afdocs` checker classifies YAML/JSON files as "non-markdown" (the same bucket as HTML pages) and looks for `.md` variants that don't exist and shouldn't. Machine-readable spec files have no markdown equivalent by design.
**Affected links** (2 of 14 in llms.txt):
- `https://docs.warp.dev/openapi.yaml`
- `https://docs.warp.dev/openapi.json`
**Action**: No fix needed. The OpenAPI specs are intentionally YAML/JSON and don't need markdown variants.

## page-size-markdown / page-size-html

**Expected status**: fail (both checks can fail as intentionally-long reference pages grow)
**Reason**: A small set of pages are intentionally long and cannot be meaningfully split. They now exceed the AFDocs 100K-char hard-fail threshold, so `page-size-markdown` and/or `page-size-html` fail on any run that samples one of them. The `afdocs-fix` skill explicitly treats page-size as a do-not-auto-fix editorial concern.
**Affected pages** (updated 2026-12-09):
- `/changelog/2026/` — current-year changelog (~113–130K md chars). Already split by year; the current year grows until year-end rollover. Drives the `page-size-markdown` failure.
- `/support-and-community/privacy-and-security/privacy/` — comprehensive privacy/legal content (~113K md chars). Kept whole for legal completeness.
- `/terminal/settings/all-settings/` — comprehensive settings reference. Below the 100K threshold as of this date but historically borderline; monitor.
**Resolved**:
- `/support-and-community/community/open-source-licenses/` — previously ~1.43M md chars because the full verbatim license notices were embedded inline. `update_licenses.py` now writes the verbatim notices to `public/THIRD_PARTY_LICENSES.txt` (served at `/THIRD_PARTY_LICENSES.txt`) and keeps `open-source-licenses.mdx` to the `## Dependencies` table (~53K chars, ~13K tokens) plus a direct link to the full license text. Enforced by `npm run test:agent-doc-outputs`.
**Sampling note**: AFDocs samples ~49–50 of ~345 sitemap pages per run, so which of these large pages surfaces (and whether a check reports fail or warn) varies between runs. Counts in the report will fluctuate accordingly.
**Action**: No fix for the remaining listed pages (current-year changelog and privacy/legal). Do not split them. Re-evaluate `/changelog/2026/` at year-end when it rolls over to `/changelog/2027/`. If `/support-and-community/community/open-source-licenses/` ever exceeds 100K chars again, treat it as a regression in `update_licenses.py`.

## section-header-quality

**Expected status**: skip
**Reason**: Only evaluated when tab panels contain section headers. Most sampled pages with tabs don't have headers inside the tab panels, so the check is skipped.
**Action**: None needed.

## markdown-url-support

**Expected status**: fail (for `/api`)
**Reason**: `/api` is a custom Astro page (`src/pages/api.astro`), not a Starlight content page. The docs-markdown integration only generates `.md` variants for Starlight doc pages under `src/content/docs/`, so `/api.md` does not exist.
**Action**: No fix needed. This page is intentionally outside the Starlight content pipeline.

## auth-alternative-access

**Expected status**: skip
**Reason**: All docs pages are publicly accessible, so no alternative access path is needed.
**Action**: None needed.
