# Nov 24 Falconer docs audit fixes and automation checks

Tracking issue: `warpdotdev/docs#1108`

## Summary

This spec defines two deliverables requested from the Nov 24, 2026 Falconer audit (`https://falconer.com/audits/warp.html`):
1. Fix all 16 remaining Nov 24 Falconer findings and 3 still-unfixed Oct 2026 Falconer findings across 4 topic-grouped documentation PRs in `warpdotdev/docs`, then close the 4 superseded Oct 2026 audit PRs (`#831`, `#833`, `#836`, `#840`).
2. Build deterministic checks and coverage fixes into `style_lint`, `docs_consistency_audit`, and `missing_docs` (PR 5, plus a paired `warpdotdev/docs-factory-config` PR if scheduled agent instructions change) so our own automations catch these classes of defects before external audits.

Content Issue #1 (`robots.txt` vs `llms.txt`) is already fixed on `main` (`public/robots.txt:6-7`, PRs `#1058` and `#990`) and requires no edit.

All customer-facing edits must follow `.agents/references/compliance-claims-policy.md`. Omit HIPAA and never imply HIPAA-regulated-workload or HIPAA BAA support.

## Pending decision gate: SCIM wording

Final wording for `src/content/docs/enterprise/security-and-compliance/sso.mdx` and `src/content/docs/enterprise/security-and-compliance/security-overview.mdx` is **pending Sales Engineering confirmation** (requested by `@hongyi-chen`). Do not merge the SCIM edit in PR 4 until Sales Engineering confirms whether SCIM / WorkOS Directory Sync is customer-supported today:

- **Option A (Sales Eng confirms SCIM / Directory Sync is customer-supported today):**
  - Keep the SCIM section on `sso.mdx` (`lines 54-64`) and keep the cross-link in `security-overview.mdx:116`.
  - Document the actual implemented behavior:
    - Initial account creation uses Just-In-Time (JIT) provisioning on first SSO login.
    - WorkOS Directory Sync webhooks handle user deprovisioning (`dsync.user.deleted` disables an existing Warp account and revokes its user-owned API keys; no-op if the user has never logged into Warp) and re-enablement (`dsync.user.created` re-enables a previously disabled Warp account; no-op if the user has never logged into Warp).
    - SCIM group sync is not supported.
- **Option B (Sales Eng confirms SCIM is NOT customer-supported today):**
  - Remove all SCIM mentions from `src/content/docs/enterprise/security-and-compliance/sso.mdx:54-64` and `src/content/docs/enterprise/security-and-compliance/security-overview.mdx:116` (the only two pages in `src/content/docs/` that mention SCIM).
  - Rename the section in `sso.mdx` from `## SCIM provisioning` to `## User provisioning` and describe SSO + JIT provisioning and domain auto-join only.
  - Update `security-overview.mdx:116` to remove `SCIM provisioning` from the link description.

## Contained PR plan (5 PRs)

### PR 1 (`warpdotdev/docs`): Keyboard shortcuts accuracy

Fixes 4 Nov 24 findings verified against `warpdotdev/warp`:

1. **`Ctrl+Shift+Enter` conflict on Windows/Linux (Contradiction 7):**
   - Ground truth: `Ctrl+Shift+Enter` starts an agent conversation (`warp/app/src/terminal/view/init.rs:1172-1193`, `warp/app/src/search/slash_command_menu/static_commands/bindings.rs:13-16`). `ToggleMaximizePane` is macOS-only (`mac_only_keystroke("cmd-shift-enter")` in `warp/app/src/util/bindings.rs:363-365`).
   - Edit `src/content/docs/getting-started/keyboard-shortcuts.mdx:327,487` and `src/content/docs/terminal/windows/split-panes.mdx:26,34`: remove `Ctrl+Shift+Enter` from `Toggle Maximize Active Pane` on Windows and Linux (leave Shortcut cell blank or mark macOS-only).
2. **Command Inspector shortcut (Contradiction 9):**
   - Ground truth: `warp/app/src/editor/view/mod.rs:927-945` removes the default keybinding for `editor_view:inspect_command` when `FeatureFlag::AgentMode.is_enabled()` (GA default). Neither `⌘+I` nor `⌘+Shift+I` is bound by default.
   - Edit `src/content/docs/getting-started/keyboard-shortcuts.mdx:101,262,422` and `src/content/docs/terminal/editor/command-inspector.mdx:16,19,22`: state that Command Inspector has no default keyboard shortcut and can be opened from the Command Palette or bound in Keybindings settings.
3. **Conversation selector shortcut on Windows/Linux (Contradiction 11):**
   - Ground truth: `warp/app/src/search/slash_command_menu/static_commands/bindings.rs:21-24` binds `/conversations` to `cmd-y` (macOS) and `ctrl-shift-Y` (Windows/Linux).
   - Edit `src/content/docs/agents/local-agents/interacting-with-agents/terminal-and-agent-modes.mdx:342`: change `Ctrl+Y` to `Ctrl+Shift+Y`.
4. **`Ctrl+⌘+K` in Windows/Linux shortcut tables (Content Issue 4):**
   - Ground truth: `warp/app/src/workspace/mod.rs:929-938` binds `workspace:show_keybinding_settings` as macOS-only (`cmd-ctrl-k`).
   - Edit `src/content/docs/getting-started/keyboard-shortcuts.mdx:321,481`: remove `Ctrl+⌘+K` from the Windows and Linux tables (leave the Shortcut cell blank).

### PR 2 (`warpdotdev/docs`): Agent conversations, forking, and image limits

Fixes 3 Nov 24 findings + 1 surviving Oct 2026 finding (`#840`):

1. **`/fork-from` vs `/fork from` (Contradiction 6):**
   - Ground truth: `warp/app/src/search/slash_command_menu/static_commands/commands.rs:737-738` defines `/fork-from`.
   - Edit `src/content/docs/agents/local-agents/interacting-with-agents/terminal-and-agent-modes.mdx:255,289,291`: replace `/fork from` with `/fork-from`.
2. **`Enter` vs modifier+`Enter` after `/fork` (Contradiction 10):**
   - Ground truth: `warp/app/src/global_actions.rs:37-45` and `warp/app/src/slash_commands/mod.rs:1128-1129` open a **new split pane** on `Enter` and a **new tab** on `Cmd+Enter` (macOS) or `Ctrl+Enter` (Windows/Linux). Fork callers do not consult `open_conversation_layout_preference` (`warp/app/src/workspace/view.rs:14201-14206`).
   - Edit `src/content/docs/agents/local-agents/interacting-with-agents/conversation-forking.mdx:52-53,61-62,90-95` and `src/content/docs/agents/local-agents/interacting-with-agents/terminal-and-agent-modes.mdx:253,280-281,294,363-364`: document that `Enter` opens the fork in a new split pane and `Cmd+Enter` / `Ctrl+Enter` opens it in a new tab.
3. **Clicking a past conversation (Contradiction 12):**
   - Ground truth: `warp/app/src/workspace/view.rs:13577-13599` and `warp/app/src/agent_conversations_model.rs:1573-1579` use `open_conversation_layout_preference` (default `"new_tab"`, configurable to `"split_pane"`).
   - Edit `src/content/docs/agents/local-agents/interacting-with-agents/index.mdx:181,215`: state that clicking a past conversation opens in a new tab by default, configurable to a split pane via `open_conversation_layout_preference`.
4. **Five-image prompt limit (surviving from Oct PR `#840`):**
   - Edit `src/content/docs/agents/local-agents/agent-context/images-as-context.mdx:20-22` and `src/content/docs/agents/cli/input-and-shell-commands.mdx:74`: document the 5-image-per-prompt limit alongside the supported formats (PNG, JPEG, GIF, WebP).

### PR 3 (`warpdotdev/docs`): Settings defaults, Codebase Context, and Secret Redaction

Fixes 3 Nov 24 findings + 2 surviving Oct 2026 findings (`#833`, `#836`):

1. **Cloud conversation storage default (Contradiction 3):**
   - Ground truth: `warp/app/src/settings/privacy.rs:109-119` sets `agents.cloud_conversation_storage_enabled` default to `true` (`src/content/docs/terminal/settings/all-settings.mdx:268` is already accurate).
   - Edit `src/content/docs/agents/local-agents/interacting-with-agents/index.mdx:185`: state that cloud conversation storage is enabled by default and can be disabled in **Settings** > **Privacy** (or `agents.cloud_conversation_storage_enabled = false`).
2. **Command allowlist default (Contradiction 4):**
   - Ground truth: `AIExecutionProfile::default()` (`warp/app/src/ai_execution_profile.rs:407`) initializes an empty allowlist (`Vec::new()`), and migration strips legacy defaults (`warp/app/src/execution_profiles/mod.rs:127-134`). The legacy setting `agents.profiles.agent_mode_command_execution_allowlist` (`warp/app/src/settings/ai.rs:1441-1450`) still carries the 6 legacy defaults (`cat`, `echo`, `find`, `grep`, `ls`, `which`).
   - Edit `src/content/docs/terminal/settings/all-settings.mdx` and `src/content/docs/agents/capabilities/agent-profiles-permissions.mdx`: distinguish `agents.execution_profiles` (empty default allowlist) from the legacy `agents.profiles.agent_mode_command_execution_allowlist` setting (6 legacy defaults).
3. **Codebase Context auto-indexing default (Contradiction 8) and paid-tier file cap (surviving from Oct PR `#833`):**
   - Ground truth: `warp/app/src/settings/code.rs:26-36` defaults `agent_mode_codebase_context_auto_indexing` to `false`.
   - Edit `src/content/docs/agents/capabilities/codebase-context.mdx:23,35`: clarify that automatic indexing of newly opened Git repositories is off by default (`agent_mode_codebase_context_auto_indexing = false`) and explain how to enable auto-indexing or trigger indexing manually.
   - Edit `src/content/docs/agents/capabilities/codebase-context.mdx:95-97`: state the verified repository file caps (up to 5,000 files on Free; up to 100,000 files on Build, Max, and Business).
4. **Secret Redaction admin enforcement clarification (surviving from Oct PR `#836`):**
   - Edit `src/content/docs/support-and-community/privacy-and-security/secret-redaction.mdx:10`: clarify that Secret Redaction is disabled by default for individual users unless enforced by an Enterprise admin in the Admin Panel.

### PR 4 (`warpdotdev/docs`): Setup, API, Ollama, SSO/SCIM, and admonition fix

Fixes 6 Nov 24 findings:

1. **API run-list query parameter (`name` vs `config_name`, Contradiction 1):**
   - Ground truth: `developers/agent-api-openapi.yaml:1483` defines `name` (not `config_name`).
   - Edit `src/content/docs/factories/api-and-sdk/index.mdx:161`: replace `config_name` with `name`.
2. **Ollama "fully local" claim (Contradiction 2):**
   - Ground truth: custom inference endpoints route requests through Warp's servers and require a publicly reachable HTTPS URL (`src/content/docs/agents/inference/custom-inference-endpoint.mdx:10,51` and `how-to-set-up-ollama.mdx:180`).
   - Edit `src/content/docs/guides/external-tools/how-to-set-up-ollama.mdx:222`: replace `"fully local, no-API-cost agent workflow"` with accurate language noting that model inference runs locally on Ollama with no third-party LLM API fees, while requests route through Warp's servers to the exposed HTTPS endpoint.
3. **Fallback shell order (Contradiction 5):**
   - Ground truth: `warp/crates/warp_terminal/src/local_tty/shell.rs:303-338` uses `zsh` → `bash` → `fish` on Unix (both macOS and Linux) and `PowerShell 7 (pwsh)` → `PowerShell 5` → `WSL` on Windows.
   - Edit `src/content/docs/getting-started/quickstart/installation-and-setup.mdx:214` and `src/content/docs/getting-started/supported-shells.mdx:16-18`: align both pages to the exact platform fallback orders.
4. **SSO / SCIM wording (Content Issue 2):**
   - Apply **Option A** or **Option B** from the Pending decision gate above once Sales Engineering confirms.
5. **Fish config file commands (Content Issue 3):**
   - Edit `src/content/docs/getting-started/supported-shells.mdx:72,76`: replace `nano ~/.config/fish` and `source ~/.config/fish` with `nano ~/.config/fish/config.fish` and `source ~/.config/fish/config.fish`.
6. **Unrendered `:::` admonition (Content Issue 5):**
   - Edit `src/content/docs/platform/team-access-billing-and-identity.mdx:140-146`: indent lines 141 and 146 by 3 spaces so they align with `:::note` on line 140 inside the numbered list item.

### Closing superseded Oct 2026 Falconer PRs

After PRs 1–4 are opened (or merged), close `warpdotdev/docs#831`, `#833`, `#836`, and `#840` with a brief comment on each linking to `warpdotdev/docs#1108` and the superseding PRs.

### PR 5 (`warpdotdev/docs`, plus `warpdotdev/docs-factory-config` if scheduled agent instructions change): Skills and automation checks

#### 1. `style_lint` deterministic checks (`.agents/skills/style_lint/style_lint.py` + tests + `SKILL.md`)

Add three report-only (non-auto-fixed) deterministic checks with unit tests:

- **`admonition-malformed`**: Detect Starlight `:::` callout fences (`:::note`, `:::tip`, `:::caution`, `:::danger`) inside list items or indented blocks whose body lines or closing `:::` fence have mismatched indentation, or unclosed `:::` fences outside fenced code blocks.
- **`platform-tab-shortcut-mismatch`**: Detect macOS-only key symbols (`⌘`, `Cmd`, `Option`, `⌥`) inside `<TabItem>` blocks labeled for Windows or Linux (e.g. `label="Windows"`, `label="Linux"`), ignoring prose that explicitly contrasts platforms (e.g. `"instead of ⌘ on macOS"`).
- **`shell-config-directory-target`**: Detect shell commands in code blocks (`nano`, `vim`, `vi`, `code`, `cat`, `source`, `.`) that target a known shell config directory instead of its config file (specifically `~/.config/fish` without `/config.fish`).

#### 2. `docs_consistency_audit` coverage starvation fix, preflight sync, deterministic authority adapters, and Nov 24 regression fixtures (`.agents/skills/docs_consistency_audit/`)

Preserve the V1 **detection-only** boundary (never edit public docs or open fix PRs).

- **Fix stale authority checkout preflight blocker (`scripts/audit_consistency.py:2523-2554`, `SKILL.md`):**
  - Add `--sync-authorities` to `preflight` (opt-in flag used by the scheduled agent) that runs `git fetch origin` on read-only sibling checkouts (`/workspace/warp`, `/workspace/warp-server`) and checks out or fast-forwards cleanly to `origin/<default-branch>` when the working tree is clean, failing loud only if the fetch fails or the repo is dirty.
  - Update `docs-factory-config/agents/Docs Consistency Audit Agent/agent.md` (in a paired `docs-factory-config` PR if needed) to pass `--sync-authorities` during scheduled preflight.
- **Fix coverage starvation (`scripts/audit_consistency.py:338-458`):**
  - Separate **deterministic full-corpus checks** from the LLM extraction budget (`--max-pages` / `--max-characters`). Deterministic authority-vs-docs checks must scan all non-excluded pages (~424 pages) on every run regardless of LLM backlog.
  - In `inventory_command`, prioritize previously deferred `backlog_pages` ahead of alphabetical restarts so the LLM extraction window rotates through the entire corpus instead of repeatedly extracting the same first pages.
- **Add deterministic source-vs-docs authority adapters (`scripts/audit_consistency.py:1086-1225`, `references/authority_rules.json`):**
  - **Settings defaults adapter**: parse `toml_path` and `default:` values from `warp/app/src/settings/*.rs` (public `warp` repo) and emit public `authority_records` with `topic: "settings-default"`.
  - **Static slash commands adapter**: parse static slash command names and keybindings from `warp/app/src/search/slash_command_menu/static_commands/commands.rs` and `bindings.rs` and emit public `authority_records` with `topic: "slash-command"` and `topic: "keyboard-shortcut"`.
  - **OpenAPI query parameters adapter**: parse operation query parameter names from `developers/agent-api-openapi.yaml` and emit public `authority_records` with `topic: "api-parameter"`.
- **Add Nov 24 Falconer regression fixtures (`references/benchmark_cases.json` + fixture files + `scripts/audit_consistency.py:2134-2138`):**
  - Add pinned extraction fixtures or delegated-skill entries covering the Nov 24 Falconer findings (shortcuts, settings defaults, `/fork-from`, OpenAPI `name` parameter, unrendered admonition, Windows/Linux `⌘`, `~/.config/fish`).
  - Update the benchmark threshold in `audit_consistency.py:2135-2138` from `len(falconer) == 24` to `len(falconer) >= 24` (or track `falconer-2026-10` and `falconer-2026-11` cohorts separately) so adding new regression cases does not break the benchmark gate.

#### 3. `missing_docs` surface-scoped slash commands and OpenAPI query parameters (`.agents/skills/missing_docs/scripts/audit_docs.py` + tests + `SKILL.md`)

- **Surface-scoped slash command coverage**: Scope `audit_slash_commands` to the owning GUI and CLI slash-command reference pages rather than matching repo-wide, fixing the known limitation documented in `.agents/skills/missing_docs/SKILL.md:186-193`.
- **OpenAPI query parameter coverage**: Parse query parameter names from `developers/agent-api-openapi.yaml` and verify documented query parameter names in `src/content/docs/factories/api-and-sdk/` match released OpenAPI parameter names, flagging unknown or renamed parameters (such as `config_name` vs `name`).

## Decisions

1. **PR grouping (5 PRs vs 1 monolithic PR vs 16 single-item PRs):**
   - **Options:** (a) 1 monolithic PR; (b) 5 topic-grouped PRs; (c) 16 per-finding PRs.
   - **Trade-offs:** 1 PR is too large to review cleanly across unrelated domains; 16 PRs create excessive review overhead.
   - **Winner:** 5 topic-grouped PRs (approved by `@rachaelrenk`).
2. **Oct 2026 Falconer PRs (`#831`, `#833`, `#836`, `#840`):**
   - **Options:** (a) Leave open; (b) Rebase and merge them separately; (c) Fold still-unfixed relevant findings into the 5-PR plan and close the 4 stale Oct PRs.
   - **Trade-offs:** Most of `#833` and `#840` are already fixed or touch moved paths (`reference/api-and-sdk/`, `reference/cli/`). Rebasing them would cause large merge conflicts.
   - **Winner:** Fold the 3 still-unfixed findings (Codebase Context paid file cap, Secret Redaction admin enforcement, 5-image prompt limit) into PRs 2 and 3, and close `#831`, `#833`, `#836`, `#840` with superseding links (approved by `@rachaelrenk`).
3. **Automation boundary (`docs_consistency_audit` detection-only vs auto-opening fix PRs):**
   - **Options:** (a) Keep `docs_consistency_audit` detection-only and expand deterministic checks; (b) Allow `docs_consistency_audit` to auto-open fix PRs.
   - **Trade-offs:** Auto-opening PRs for semantic/policy contradictions risks publishing unreviewed security, privacy, or billing claims.
   - **Winner:** Keep `docs_consistency_audit` detection-only; put fast PR-time structural checks in `style_lint`, deterministic source-vs-docs authority checks and full-corpus coverage in `docs_consistency_audit`, and surface-scoped coverage in `missing_docs`.
4. **SCIM documentation:**
   - **Status:** Pending Sales Engineering confirmation (Option A vs Option B above).

## Assumptions

- **Assumption 1:** The 5-image prompt limit from Oct PR `#840` and the 100,000-file Codebase Context cap for Build/Max/Business from Oct PR `#833` remain current on `main` (implementer will re-verify against current source before committing PRs 2 and 3).
- **Assumption 2:** The Session Sharing restructuring in Oct PR `#840` and ZDR legal-review wording in Oct PR `#836` are intentionally excluded because `main` already updated ZDR/privacy framing and Session Sharing routing; if a reviewer wants them revisited, they will be tracked separately.
- **Assumption 3:** `style_lint` new rules (`admonition-malformed`, `platform-tab-shortcut-mismatch`, `shell-config-directory-target`) are report-only (`--fix` does not mutate them) to avoid unintended edits to MDX structure or shell commands.
- **Assumption 4:** `docs_consistency_audit` deterministic full-corpus checks run without LLM calls and emit candidates/findings through the existing public-safe schema without exposing private repository paths, symbols, or hashes.

## Out of scope

- **Content Issue #1 (`robots.txt` vs `llms.txt`)**: Already fixed on `main` (`public/robots.txt:6-7`).
- **Auto-fixing semantic contradictions in `docs_consistency_audit`**: Deliberately excluded to preserve human review for product, security, privacy, and billing claims.
- **Re-auditing legal-review ZDR wording (`#836`) or reverting Session Sharing IA (`#840`)**: Out of scope for the Nov 24 audit fixes; requires separate Legal/IA sign-off if desired.
- **HIPAA compliance claims**: Prohibited by `.agents/references/compliance-claims-policy.md`.

## Validation criteria

Every PR must pass all applicable checks before requesting review:

### Docs PRs (PRs 1–4)
1. **Astro Starlight build**: `npm run build` exits `0` in `/workspace/docs`.
2. **Style lint**: `python3 .agents/skills/style_lint/style_lint.py --changed` reports `0` errors.
3. **UI reference validation**: `python3 .agents/skills/validate_ui_refs/validate_ui_refs.py --changed` reports `0` errors.
4. **Broken links**: `python3 .agents/skills/check_for_broken_links/check_links.py --changed` reports `0` broken links.
5. **Diff hygiene**: `git diff --check` exits `0`.
6. **Visual proof (computer-use)**:
   - PR 1: Screenshot of the rendered Windows and Linux tabs on `/getting-started/keyboard-shortcuts/` confirming no `⌘` symbols and no `Ctrl+Shift+Enter` on `Toggle Maximize Active Pane`.
   - PR 4: Screenshot of the rendered note callout on `/platform/team-access-billing-and-identity/` confirming the `:::note` admonition renders as a styled Starlight aside rather than literal `:::note` text.

### Automation & skills PR (PR 5)
1. **Style lint unit tests**:
   - `python3 -m unittest discover -s .agents/skills/style_lint -p 'test_*.py'` exits `0`, including new regression tests for `admonition-malformed`, `platform-tab-shortcut-mismatch`, and `shell-config-directory-target`.
   - `python3 .agents/skills/style_lint/style_lint.py --all --output /tmp/style-lint.json` exits `0` with no false-positive errors on `main` (after PRs 1–4 land).
2. **Docs consistency audit unit tests & benchmark**:
   - `python3 .agents/skills/docs_consistency_audit/scripts/test_audit_consistency.py` exits `0`, including new tests for `--sync-authorities`, backlog rotation / full-corpus deterministic checks, and the new authority adapters (settings defaults, static slash commands, OpenAPI query parameters).
   - `python3 .agents/skills/docs_consistency_audit/scripts/audit_consistency.py benchmark --output /tmp/docs-consistency-benchmark.json` exits `0` with `passed: true` and `production_path_errors: 0`.
3. **Missing docs unit tests**:
   - `python3 .agents/skills/missing_docs/scripts/test_audit_docs.py` exits `0`, including new tests for surface-scoped slash-command coverage and OpenAPI query-parameter checking.
4. **Factory config tests (if `warpdotdev/docs-factory-config` is modified)**:
   - `pytest` (or `python3 -m unittest discover -s tests`) in `/workspace/docs-factory-config` exits `0`.
