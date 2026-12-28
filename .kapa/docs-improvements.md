# Kapa docs improvements log

Window: 2026-11-01 to 2026-12-01.
Docs project `7c2b9650-9197-4f55-b827-6856480fa1e1`.
Front gaps reviewed for support themes.

Run: 2026-12-01 via Platform MCP and kapa-improve-docs methods.
Target PR: [docs#1135](https://github.com/warpdotdev/docs/pull/1135).

## Changed (this run)

### Factory consumer subscription vs API / platform charges

- **Decision:** strengthen discoverability
  (already partially filled on this PR).
- **Pages:** `factories/managing-plans-and-billing.mdx`,
  `factories/harnesses/index.mdx`,
  `factories/harnesses/authentication.mdx`,
  `factories/index.mdx` (execution cross-link).
- **Evidence:** top cluster “Model Access and Account Support”
  (37 threads / 25 users); uncertain factory threads on
  Claude/Codex/OpenAI subscription for factories; questions such as
  “can i use warp factories with my own anthropic api key without
  paying warp?”, “can i use my claude or codex subscription”,
  draft replies about OpenAI subscription on factories.
- **Change:** explicit “subscription sign-in is not factory harness
  credential” plus link to inference funding; overview execution
  section points readers there.

### No REST create-factory

- **Decision:** document limitation.
- **Page:** `factories/factory-api.mdx`.
- **Evidence:** top cluster factories management; questions
  “can you create new factories via API right now?”,
  “Live-managed factory definition… API endpoints?”.
- **Change:** state no create endpoint; create via web app or
  Factory MCP `create_factory`.

### Factory MCP is not live duplex push

- **Decision:** clarify request/response model.
- **Page:** `factories/factory-mcp.mdx`.
- **Evidence:** uncertain “I made my … Code use Warp MCP…
  can't really listen back… polling…”.
- **Change:** tools are call/result; use `get_conversation` /
  notifications instead of expecting push.

### Implement worker npm / packages

- **Decision:** troubleshooting fill.
- **Pages:** `factories/use-cases/issue-implementation.mdx`,
  `factories/troubleshooting.mdx`.
- **Evidence:** uncertain “implementer agent get access to npm
  packages”.
- **Change:** environment + runner + network policy guidance.

### No separate Factories “projects” feature

- **Decision:** clarify sizing/model.
- **Page:** `factories/index.mdx`.
- **Evidence:** uncertain “does warp factories have a projects
  feature?”.
- **Change:** factory owns repos/workers; tracker projects remain
  intake filters.

### Foreman ambiguity / parallelization

- **Decision:** short guidance beside human control.
- **Page:** `factories/how-factories-work.mdx`.
- **Evidence:** uncertain “How ambiguous… hand a foreman? …
  parallelize…”.
- **Change:** rough intake OK with triage/planning; one work item
  unit; stages/gates block within item.

### Preview URLs discoverability

- **Decision:** cross-link only (page already complete).
- **Page:** `factories/index.mdx` → `preview-urls.mdx`.
- **Evidence:** uncertain “preview url” from factories landing.

## Already covered / no further change

- Alias immutability, empty/failed runs, continue after finish,
  GitHub setup-resume — already on PR 1135.
- Preview URLs full page exists; only overview link added.
- OpenTelemetry for factories — self-hosting monitoring docs exist;
  not expanded here (scope = public factory fills PR).
- Docs monthly coverage-gap clusters empty for Nov/Oct; used
  uncertain threads + top questions + Front gaps.

## Not now (out of PR 1135 / needs product or separate PR)

- Bug bounty / vulnerability compensation policy (Front gaps) —
  Security/Legal.
- Promotional subscription duration / paid plan showing Free —
  billing support ops.
- Startup $10k credits / early access FAQ — sales/product publish.
- Cloud run self-serve delete — product gap (privacy@ path already
  cited by Kapa).
- Git commit graph / full SCM panel — feature request, not docs
  invent.
- Localization / UI language — product.
- Agent-only MCP/skills path probes (few unique users) — noise /
  eval traffic.
- “when tests are created in the implementation stage?” — workflow
  is definition-specific; log only unless more volume.

## Next run

Re-read this log. Prefer new public-doc PRs for non-factory themes.
Revisit factory items only if unique-user volume grows after these
pages ship.
