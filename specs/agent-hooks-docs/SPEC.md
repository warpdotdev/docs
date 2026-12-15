# Agent Hooks public documentation

## Summary

Add public documentation for **Agent Hooks** in Warp Factories under the **Factory configuration** section of `docs.warp.dev/factories`. The documentation explains how teams run deterministic shell scripts at fixed points in a factory run's agent loop using existing hook configurations (starting with `.cursor/hooks.json`), accurately reflects the currently shipped coverage, and cross-links from the factory definition reference and related factory pages.

## Product behavior

1. **Feature positioning and legal-safe framing**
   - Lead with Warp's own feature name: **Agent Hooks** (lowercase "agent hooks" or "hooks" in generic mid-sentence references; follow `AGENTS.md` and `.agents/references/terminology.md`).
   - Frame compatibility around user portability: teams can bring existing hook configurations without rewriting them.
   - Reference the literal file path (`.cursor/hooks.json`) over brand callouts. Use plain text only when naming Cursor (no logos, icons, or brand styling).
   - State accurately that Agent Hooks currently reads existing `.cursor/hooks.json` configurations, with support for additional hook formats planned. Do not name unshipped third-party formats or promise timelines.
   - Write all prose, examples, and schema descriptions from scratch. Do not copy descriptions, example scripts, or JSON schemas from external documentation.
   - Include a one-line non-affiliation note at the bottom of the page:
     `Cursor is a trademark of Anysphere, Inc. Warp is not affiliated with or endorsed by Anysphere, Inc.` (The requester may adjust or remove this line after previewing the rendered docs.)
   - Follow `.agents/references/compliance-claims-policy.md`: make no compliance or DLP claims; never mention HIPAA.

2. **Scope and availability**
   - State clearly in the opening section that Agent Hooks currently applies only to factory runs using the **Warp Agent** harness (`harness.type: oz` or `model: ...`).
   - State that Agent Hooks is configured only through factory definition files (`factory.yaml` and worker frontmatter). There is no web UI form for hooks.
   - State that Warp never scans repositories for `.cursor/hooks.json` or reads `~/.cursor/hooks.json`; every hook directory must be explicitly selected in the factory definition.
   - State that sync rejects `hooks` on any worker whose effective harness is not the Warp Agent (including factory-wide `hooks` when any worker uses Claude Code, Codex, or Pi, or when an automation or benchmark overrides a worker's harness to a non-Warp Agent harness).

3. **Configuration scopes and precedence**
   - Document all three places where `hooks` can be declared:
     1. Top-level `hooks` in `factory.yaml` — applies to every declared worker; cannot be cleared by a worker; does not apply to Scorers or the Self-improvement agent.
     2. `workerDefaults.hooks` (legacy alias `agentDefaults.hooks`) in `factory.yaml` — inherited by workers that omit `hooks`; a worker can replace it with its own `hooks` list or clear it with `hooks: []`.
     3. Worker frontmatter `hooks` in `workers/<name>/worker.md` (legacy `agents/<name>/agent.md`).
   - Document source entry fields:
     - `format` (required): currently accepts `cursor` (reads `hooks.json` inside the configured directory).
     - `repository` (optional): `{ owner, name, codeForge? }`, matching a repository attached to the factory. `codeForge` defaults to the attached repository's forge.
     - `path` (required): relative directory path from the repository root (no leading `/`, no `..`, no backslashes; `.` for the repo root) when `repository` is set, or an absolute worker directory path starting with `/` when `repository` is omitted.
     - `strict` (optional boolean, default `false`): turns every evaluation failure on a blocking event (timeout, crash, empty output, malformed output, unsupported control output) into a denial (or halted prompt on `beforeSubmitPrompt`), and enforces `ask` on `preToolUse`.
     - `onAsk` (optional string, default `deny`): controls headless behavior when a hook returns `ask`. `deny` denies the tool call and lets the run continue; `fail_run` denies the tool call and ends the run as failed.
   - Omit `allowDeferred` from rendered public prose and tables. Add a non-rendering MDX comment `{/* TODO: Document allowDeferred on hook entries once deferred factory repositories (repositories[].deferred) are documented. */}` in both `factories/agent-hooks.mdx` and `factories/factory-as-code.mdx`.
   - Document merge and precedence rules:
     - Worker-level (or inherited `workerDefaults`) entries run before factory-level entries, each in declared order.
     - All matching hooks run concurrently (up to 4 concurrent hook processes per run) and results merge deterministically by source priority, event order, and array order.
     - Permission verdicts merge by severity: `deny` > `ask` > `allow` > no opinion.
     - When multiple entries resolve to the same canonical file, that file runs once under the first entry's location with the stricter `strict` and `onAsk` settings.

4. **Supported vs. unsupported `.cursor/hooks.json` coverage**
   - Document the **13 active events** (command hooks only; `version: 1` required):
     - Pre-execution / blocking: `beforeSubmitPrompt` (including the first prompt of a factory run and file/rule `attachments`), `preToolUse`, `beforeShellExecution`, `beforeMCPExecution`, `subagentStart` (parent-side for native `run_agents` children, per-child allow/deny).
     - Turn control: `stop` (fires with `completed`, `aborted`, or `error`; honors `followup_message` on `completed` turns only, with per-binding `loop_limit` default `5`, capped at `8` across a continuation chain).
     - Observational / post-execution: `sessionStart` (honors returned `env` for later hooks in the conversation), `postToolUse`, `afterShellExecution`, `afterMCPExecution`, `postToolUseFailure`, `afterAgentResponse`, `afterAgentThought`.
   - Explicitly list **currently unsupported features** so users porting existing `.cursor/hooks.json` files are not surprised:
     - Events parsed with a warning and not fired yet: `sessionEnd`, `subagentStop`, `beforeReadFile`, `afterFileEdit`, `preCompact`.
     - Events never fired (no Warp equivalent): `beforeTabFileRead`, `afterTabFileEdit`, `workspaceOpen`.
     - `type: "prompt"` hooks: parsed and skipped with a warning (command hooks beside them still load).
     - `updated_input` rewrites: denied on pre-execution boundaries rather than silently running the original input.
     - `additional_context`: decoded and logged, not yet delivered to the model.
     - Server-side subagents, automatic compaction, SSH/WSL sessions, and interactive Warp GUI/TUI sessions.

5. **Runtime behavior, permissions, and key script-porting caveats**
   - **Tightening-only permissions**: Hooks can deny or require confirmation, but a hook `allow` never bypasses Warp's own permission rules or denylists. In headless factory runs, `ask` degrades to `deny` (or fails the run when `onAsk: fail_run`).
   - **Exit codes and failure defaults**: Exit `0` applies JSON stdout; exit `2` blocks on permission hooks and halts on `beforeSubmitPrompt`; other non-zero exits, crashes, and timeouts fail open unless `failClosed: true` in the hook definition or `strict: true` on the factory source; malformed JSON on permission hooks fails closed.
   - **Timeouts and limits**: Default timeouts are 30 s for pre-execution hooks and 60 s for post-tool/other hooks (configurable per hook up to 600 s; timer starts when the hook acquires one of the 4 execution slots). Stdout is capped at 1 MiB. Background processes spawned by a hook are terminated when the hook exits.
   - **Working directory and immutability**: Repository-sourced hooks run with the repository root as working directory; worker-path hooks run from the hook directory. Hook definitions are parsed and finalized once per run at startup; later edits to `hooks.json` do not change the active definitions for that run (though referenced scripts are read when executed).
   - **Environment and credential boundaries**: Warp scrubs its own credentials and `GITHUB_PERSONAL_ACCESS_TOKEN` from hook environments (hooks that call external APIs or `gh` must supply their own credentials). Third-party environment variables present in the startup environment pass through. Warp injects `WARP_*` identity variables (`WARP_PROJECT_DIR`, `WARP_VERSION`, `WARP_HOOK_PROTOCOL_VERSION`, `WARP_RUN_ID`, `WARP_USER_EMAIL`, `WARP_CODE_REMOTE`) alongside compatibility aliases (`CURSOR_PROJECT_DIR`, `CURSOR_VERSION`, `CURSOR_USER_EMAIL`, `CURSOR_CODE_REMOTE`, `CLAUDE_PROJECT_DIR`).
   - **Key script-porting caveats**:
     - `transcript_path` is always `null` (Warp stores transcripts in SQLite) and `CURSOR_TRANSCRIPT_PATH` is never set.
     - Batched file reads and edits are split into one event per file on `preToolUse`, `postToolUse`, and `postToolUseFailure`; denying any file denies the entire tool call.
     - `tool_output` uses Warp's own JSON result shape (`kind` field), not Cursor's.
     - Denials return the hook's `agent_message` (or `user_message`) to the model in a structured tool-call error result and emit `hook_notice` / `hook_diagnostic` records in run output.

6. **Concrete original example**
   - Include one complete, original, copyable end-to-end example showing:
     1. A `factory.yaml` snippet selecting `.cursor` from an attached repository with `strict: true` and `onAsk: deny`.
     2. A `.cursor/hooks.json` file (`version: 1`) registering a `beforeShellExecution` command hook.
     3. A short original POSIX shell script (e.g., `.cursor/hooks/block-force-push.sh`) that reads JSON from stdin, blocks `git push --force` / `git push -f` with `permission: "deny"` and an `agent_message`, and allows other commands.
     4. How to verify the hook worked (run validation / start a factory run and check the denial notice in run output).

## Technical design

### Rollout verification (Gate 0)
- Production rollout verified via the repository's rollout check (Gate 0 passed; Agent Hooks is enabled in production).
- Client runtime behavior and `.cursor/hooks.json` compatibility verified against the public `warpdotdev/warp` checkout (`crates/ai/src/hooks/`, `specs/agent-hooks/architecture.md`, and `specs/agent-hooks/cursor-script-compatibility.md`) and current Factory file validation rules.

### Content design plan (for the implementation PR body)
- **Target audience and JTBD**: A platform or engineering team lead configuring a Warp Factory who wants to enforce deterministic guardrails or audit logging during factory runs — and reuse existing `.cursor/hooks.json` scripts without rewriting them.
- **Problem statement**: Without documentation, teams cannot discover or configure the `hooks` fields in `factory.yaml` and `worker.md`, do not know that hooks require the Warp Agent harness and explicit selection, and hit unexpected warnings or denials when porting `.cursor/hooks.json` scripts that use unsupported events, prompt hooks, or input rewrites.
- **Goals**:
  1. Configure factory-wide, default, or worker-specific agent hooks in `factory.yaml` and `worker.md`.
  2. Determine which `.cursor/hooks.json` events and behaviors work today and how failures, `strict`, and `onAsk` behave in headless factory runs.
  3. Port or write a command hook script and verify it triggers during a factory run.
- **Purpose and value added**: Agent Hooks is a distinct Factory configuration surface with its own schema, runtime model, and compatibility caveats that cannot fit as a small subsection of `factory-as-code.mdx`.
- **Content type and model**: **Feature documentation (combined)** — readers need both the conceptual model (how hooks work, precedence, supported events) and the configuration procedure/example in one place.
- **Skills and templates to use**: `.agents/skills/draft_feature_doc/SKILL.md` and `.agents/templates/feature-doc.md` (following `docs-quality` skill and `AGENTS.md`).
- **High-impact scenarios**:
  - Covers: configuring `hooks` in `factory.yaml` / `workerDefaults` / `worker.md` for repository and worker directories; running `.cursor/hooks.json` command hooks; handling `strict` and `onAsk`; key script-porting caveats; one complete original example.
  - Excludes: full per-tool `tool_input`/`tool_output` JSON schema reference, complete environment scrub list, `allowDeferred` (deferred repositories are not yet documented), and unshipped Phase 2/3 features (prompt hooks, input rewrites, GUI/TUI, additional formats).

### Files to create and modify

1. **Create `src/content/docs/factories/agent-hooks.mdx`**
   - Frontmatter:
     ```yaml
     ---
     title: Agent Hooks
     description: >-
       Run custom command scripts at fixed points in a factory run's agent loop
       using existing .cursor/hooks.json configurations.
     sidebar:
       label: "Agent hooks"
     ---
     ```
   - Section structure (sentence case headers, following `.agents/templates/feature-doc.md` and `AGENTS.md`):
     - Opening paragraph (what Agent Hooks does, factory-only + Warp Agent harness scope, `.cursor/hooks.json` support with additional formats planned)
     - `## How Agent Hooks work` (explicit selection, one-time finalization, tightening-only permissions, concurrency/merge order, environment & credential scrubbing)
     - `## Configuring hooks in a factory definition` (prerequisites + step-by-step for `factory.yaml`, `workerDefaults.hooks`, and `workers/<name>/worker.md`, field table, harness constraint, and `{/* TODO: ... */}` for `allowDeferred`)
     - `## Example: blocking force pushes` (complete original `factory.yaml`, `.cursor/hooks.json`, shell script, and verification step)
     - `## Supported hook events and compatibility` (table of the 13 active events, explicit list of unsupported/unfired features and warnings/denials, exit codes/timeouts/`strict`/`onAsk`, and key script-porting caveats)
     - `## Related pages` (links to Factory definition as code, Warp Agent harness, Factory security, Factory Skills, Managing factory permissions)
     - Non-affiliation note at the bottom of the page.

2. **Edit `src/sidebar.ts`** (`src/sidebar.ts:472-475`)
   - Add `{ slug: 'factories/agent-hooks', label: 'Agent hooks' },` inside the `'Factory configuration'` group (e.g., right after `{ slug: 'factories/mcp', label: 'MCP servers' }` or beside `Skills` / `Permissions`).

3. **Edit `src/content/docs/factories/factory-as-code.mdx`**
   - Add `### \`hooks\`` under `## \`factory.yaml\`` (near `### \`mcpServers\`` at `factory-as-code.mdx:473`), documenting the `hooks` list fields (`format`, `repository`, `path`, `strict`, `onAsk`), the Warp Agent harness requirement, that top-level hooks apply to every declared worker and cannot be cleared (and exclude Scorers and Self-improvement), and linking to `/factories/agent-hooks/`. Include the `{/* TODO: ... */}` comment for `allowDeferred`.
   - Add a `hooks` row to the `### \`workerDefaults\`` table (`factory-as-code.mdx:579-585`) with anchor `<span id="agentdefaultshooks" />` noting inheritance and replacement/clearing (`hooks: []`).
   - Add `hooks` to the `## \`workers/<name>/worker.md\`` frontmatter table (`factory-as-code.mdx:731-741`), noting that worker hooks override `workerDefaults.hooks` and run before factory-level `hooks`.

4. **Edit `src/content/docs/factories/harnesses/warp-agent.mdx`** (`warp-agent.mdx:15-23` and `warp-agent.mdx:66-76`)
   - Add a concise bullet under `## Key features` (or `## When to choose Warp Agent`) noting support for [Agent Hooks](/factories/agent-hooks/) in factory runs, and add `* [Agent Hooks](/factories/agent-hooks/)` to `## Related pages`.

5. **Edit `src/content/docs/factories/permissions.mdx`** (`permissions.mdx:86-98`)
   - Add one concise sentence under `## Factory permissions and external access` clarifying that factory roles control human access to the factory, while [Agent Hooks](/factories/agent-hooks/) enforce automated tool-level guardrails during runs, and add `* [Agent Hooks](/factories/agent-hooks/)` to `## Related pages`.

## Decisions

| Decision | Options considered | Chosen option & rationale |
| --- | --- | --- |
| Page structure & placement | (A) Single page under **Factory configuration** + schema entries in `factory-as-code.mdx` + cross-links; (B) Split into overview page + separate compatibility reference sub-page | **Option A** — Requester selected a single page (`factories/agent-hooks.mdx`) plus schema reference in `factory-as-code.mdx` and cross-links from `harnesses/warp-agent.mdx` and `permissions.mdx`. Matches sibling pages (`Factory Skills`, `MCP servers`) and avoids page sprawl. |
| Compatibility depth | (A) Focused guide (config, events, behavior, key caveats, 1 example); (B) Full reference (all JSON shapes, full env/scrub lists, stdout schemas) | **Option A** — Requester selected the focused guide to keep the page scannable and maintainable as hooks evolve. |
| `allowDeferred` field | (A) Omit with hidden MDX TODO comment; (B) Document briefly now | **Option A** — Requester asked to omit `allowDeferred` until deferred repositories (`repositories[].deferred`) are documented, and add a non-rendering MDX `{/* TODO: ... */}` comment so it is not overlooked later. |
| Unsupported & planned features | (A) List currently unsupported features (warnings/denials) + general planned-formats note; (B) Mention only shipped features and planned formats | **Option A** — Requester confirmed listing currently unsupported `.cursor/hooks.json` features that warn or deny today, while keeping future-work phrasing general (no specific unshipped format names or timelines). |
| Non-affiliation note | Standard trademark/non-affiliation note vs. omit | **Include standard note** — Requester approved `"Cursor is a trademark of Anysphere, Inc. Warp is not affiliated with or endorsed by Anysphere, Inc."`, noting they may adjust or remove it after seeing the docs preview. |

## Assumptions

- **Assumption**: The `factories/agent-hooks.mdx` page uses the `workers/` layout as the primary syntax and notes `agents/` / `agentDefaults` as legacy aliases, matching `factory-as-code.mdx` and `factory-skills.mdx`.
- **Assumption**: No new screenshots or diagrams are required because Agent Hooks has no web UI configuration surface; visual verification confirms the rendered Astro Starlight page layout, navigation, tables, and code blocks.

## Out of scope

- Full JSON schema reference for `tool_input`, `tool_output`, `hook_notice`, `hook_diagnostic`, and the complete environment scrub list (excluded per focused-guide decision).
- Documenting `allowDeferred` and deferred factory repositories (deferred until deferred repositories are documented; tracked via MDX TODO comment).
- Documenting planned future work as shipped: Phase 1.5 interactive GUI/TUI hooks, Phase 2 events (`sessionEnd`, `subagentStop`, `beforeReadFile`, `afterFileEdit`, `preCompact`), `type: "prompt"` hooks, `updated_input` rewrites, `additional_context`, bounded permission loosening, and Phase 3 format adapters (Claude Code, Codex).
- Documenting Agent Hooks outside Warp Factories (standalone cloud runs or local Warp Terminal).

## Validation criteria

1. **Style lint passes with zero errors**:
   ```bash
   python3 .agents/skills/style_lint/style_lint.py --changed
   ```
2. **Internal link and anchor check passes**:
   ```bash
   python3 .agents/skills/check_for_broken_links/check_links.py --internal-only
   ```
3. **Astro Starlight site build succeeds**:
   ```bash
   npm run build
   ```
4. **MDX TODO comment does not leak into built HTML**:
   ```bash
   ! grep -rn "allowDeferred" dist/factories/agent-hooks/ dist/factories/factory-as-code/
   ```
5. **Docs quality policy / PR contract checks pass**:
   - Run `.agents/skills/doc_quality_policy/check_compression_contract.py` and `.agents/skills/doc_quality_policy/check_pr_contract.py` (per `docs-quality` skill) and verify the PR body contains `## Content design plan` and all required sections.
6. **Legal & compliance check**:
   - Confirm no Cursor logos/icons, no lifted third-party docs/examples, non-affiliation note is present, and no HIPAA or unapproved compliance claims appear anywhere in the diff.
7. **Visual proof (computer use)**:
   - Serve the built docs site (`npm run preview`) and capture a screenshot of `/factories/agent-hooks/` via `computer_use` confirming the sidebar entry under **Factory configuration**, page layout, tables, code blocks, and non-affiliation note render cleanly with no broken formatting.
