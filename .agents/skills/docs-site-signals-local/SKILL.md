---
name: docs-site-signals-local
description: >-
  Local stopgap for the docs site-signals self-improvement loop. Runs the same
  redacted Vercel Web Analytics + Kapa MCP coverage-gaps / top-questions workflow
  as docs-site-signals, but uses MCP servers already connected in the local Warp
  session (not factory-managed MCP). Use when the user asks to run site-signals
  locally, before factory Vercel/Kapa MCP is installed, or as a manual Monday
  substitute without BigQuery or Metabase.
---

# Docs site signals (local stopgap)

Manual / local-agent path for the weekly docs self-improvement loop while the
**Docs Factory** is waiting on admin-managed **Vercel** and **Kapa** MCP
installs. Same signal contract and privacy rules as
`.agents/skills/docs-site-signals/SKILL.md`. **Does not use BigQuery or
Metabase.**

This skill is temporary. When factory MCP is live, prefer the scheduled
factory agent + `docs-site-signals`. Keep this skill until that path is proven,
then delete or fold leftovers into the factory skill in a follow-up PR.

## When to use

- User asks to run site-signals / docs self-improve **locally**
- Factory UI requires admin to add Vercel/Kapa MCP
- Dry-run or ad-hoc Monday substitute from a Warp session with local MCP

Do **not** use this skill for factory-scheduled automations. Factory runs must
use managed MCP (`warpId` installs), not this local path.

## Environment requirements

- Docs repo checkout (`warpdotdev/docs`); `gh` authenticated
- **Local Warp session** with these MCP servers **running and authorized**:
  - **Vercel** MCP (project `docs` / team Warp) — required
  - **Kapa** MCP — required for full runs; if missing, log `Kapa: unavailable`
    and continue Vercel-only with a higher PR bar
- Working tree clean enough to branch / worktree for log + optional content PR
- Optional Slack only if the user explicitly asks to notify `#growth-docs`
  (default **no Slack** for local stopgap runs)

No factory schedule guard. No Oz cloud secrets required for MCP (auth is the
local Warp MCP install).

## How to invoke

In Warp Agent Mode from the docs repo (or with the repo in context):

```text
Run the docs-site-signals-local skill for a full stopgap site-signals pass.
```

Or: “run local site-signals” / “site-signals with local MCP”.

## Relationship to docs-site-signals

1. **Read** `.agents/skills/docs-site-signals/SKILL.md` first (and
   `.agents/references/docs-page-feedback.md` if needed).
2. Execute that skill’s **signal sources**, **security boundary**, **decide
   actions**, **run log**, **standing content PR**, and **review-docs-pr →
   fix** steps **except** where this file overrides.
3. Do not reimplement thresholds or redaction rules here — change them only in
   `docs-site-signals` so factory and local stay aligned.

## Local overrides

### MCP source

Use **only** MCP tools available in **this** Warp conversation (local
installations). Do not assume factory `mcpServers` / `warpId` entries exist.
If Vercel MCP tools are missing, **blocked run** — same as the parent skill
(no invented metrics).

### Run mode marker

Every log entry and PR body section for this run must include:

```text
Mode: local-stopgap (Warp local MCP; not factory-managed)
```

### Run log

Same file and branch as the factory path so history stays one stream:

- Branch: `chore/docs-site-signals-log`
- File: `.agents/logs/docs_site_signals_runs.md`

Prepend the parent skill’s template, plus:

```markdown
- Mode: local-stopgap (Warp local MCP; not factory-managed)
- Operator: local Warp session (no factory run id unless known)
```

Omit `Oz run` unless a real cloud/factory run id exists.

### Content PR

Same standing branch/title as parent (`docs/docs-site-signals`,
`docs: site-signals driven doc fixes`). In the PR body dated section, note
`local-stopgap`. Still run `review-docs-pr` → fix IMPORTANT/CRITICAL on that
branch before finishing.

### Slack

Default: **do not post**. Local runs are operator-driven; channel noise is
optional. Post only if the user asks, using the parent skill’s actionable-only
rules and redaction.

### Schedule guard

Skip the factory Pacific-time guard. Local runs are on-demand.

## Workflow (checklist)

1. Confirm Vercel MCP tools respond (e.g. `aggregate_events` on project
   `docs`). If not, blocked + log.
2. Collect Vercel aggregates per parent skill (7d; optional 28d).
3. Collect Kapa MCP coverage gaps + top questions per parent skill (project
   `7c2b9650-9197-4f55-b827-6856480fa1e1`; weekly → monthly → quarterly).
4. Decide actions with parent thresholds; prefer multi-source evidence.
5. Write run log on `chore/docs-site-signals-log` (verify write + push).
6. If thresholds met: standing content PR + review-docs-pr loop.
7. Summarize outcome to the operator in chat (counts, safe paths, PR links).
8. Slack only if requested.

## Do not

- Require factory-managed MCP or admin OAuth installs for this path
- Require or call BigQuery / Metabase
- Store raw comments, search queries, or Kapa thread bodies in git
- Open multiple open PRs for this automation
- Post to Slack by default
- Skip Kapa coverage gaps or top questions when local Kapa MCP is available
- Claim the factory Monday automation is healthy solely because a local run
  succeeded
