# Docs site signals run log

## 2026-12-29

- Outcome: PR opened
- Mode: local-stopgap (Warp local MCP; not factory-managed)
- Operator: local Warp session (no factory run id)
- Vercel: available
- Kapa: available (top questions: monthly 2026-11; coverage gaps: quarterly 2026-07–09 — weekly/monthly gap clusters empty)
- Feedback (7d 2026-12-21–28): 11 total · 2 down · top safe paths: `/guides/` (1), `/terminal/more-features/accessibility/` (1) — below ≥3 threshold
- 404 (7d): 1064 · pathClass public 466 / unknown 598 · top public safe paths (no existing vercel.json redirect): `/agents/using-agents/agent-mode/` (6), `/factories/how-warp-factories-work/` (6), `/factories/overview/` (6), plus lower-volume legacy paths
- Search zero-results (7d): 23 (7 visitors)
- Kapa coverage gaps (quarterly): Uninstalling Warp Agent CLI (3); Ignore patterns in completions (3); Warp autostart and tray behavior (3); GitHub Copilot integration (3); Changing account email (3) — no content PR (low unique users / needs product verification)
- Kapa top questions (monthly Nov): Model Access and Account Support (37 thr / 25 users); Warp MCP and Skills Configuration (13/2); Warp Installation and Maintenance (10/10); Warp Factories Management (10/7); …
- Actions: draft PR https://github.com/warpdotdev/docs/pull/1318 — 12× 308 redirects for high-traffic public Docs404 legacy paths (incl. multi-source BYOK `/agents/bring-your-own-key/` → BYOK page)
- Notes: review-docs-pr = destinations verified against content tree; redirects-only diff; no Slack (local default). Prior same-day blocked log entry left above for history.
- Oz run: omitted


## 2026-12-28

- Outcome: Blocked
- Vercel: unavailable
- Kapa: unavailable
- Feedback (7d): n/a (Vercel MCP unavailable)
- 404 (7d): n/a (Vercel MCP unavailable)
- Search zero-results (7d): n/a (Vercel MCP unavailable)
- Actions: none
- Notes: Vercel MCP server is not connected in this run environment; cannot query production Web Analytics custom events (`DocsPageFeedback`, `Docs404`, `DocsSearch`). Kapa is also unavailable. No metrics invented and no content PR opened.
- Oz run: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a2bd98-3c8f-7a44-ab88-0f6edce81247

## 2026-12-21

- Outcome: Blocked
- Vercel: unavailable
- Kapa: unavailable
- Feedback (7d): n/a (Vercel MCP unavailable)
- 404 (7d): n/a (Vercel MCP unavailable)
- Search zero-results (7d): n/a (Vercel MCP unavailable)
- Actions: none
- Notes: Vercel MCP server is not connected in this run environment; cannot query production Web Analytics custom events (`DocsPageFeedback`, `Docs404`, `DocsSearch`). Kapa is also unavailable. No metrics invented and no content PR opened.
- Oz run: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a2998b-b893-7317-8eb5-e29bcc63347c
