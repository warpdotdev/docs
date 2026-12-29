# Warp terminology

Use this glossary everywhere you write about Warp. Keep definitions short, concrete, and consistent. If a term is likely unfamiliar outside developer audiences, include a short plain-language explanation you can reuse on first mention.

This is the authoritative glossary for documentation. The unmaintained Notion Dictionary is not an input or a fallback. Positioning lives in `.agents/rules/warp-positioning.md`; naming changes do not establish changes to shipped behavior.

## Maintaining this glossary

Review terminology weekly and when a verified interface or approved name changes. Use the `sync_terminology` skill to compare the glossary with evidence from the owning UI, API, command, or approved positioning guidance. Keep the source revision and any deployment limits with the proposed change.

Docs maintainers own the glossary and voice guidance. The docs maintainer reviewing the PR resolves naming and writing questions; changes to approved positioning require confirmation from Zach Lloyd or his designated delegate. Ask the relevant engineering source owner to resolve technical claims. If no responsible maintainer is identified, ask the requester rather than approving a policy yourself. This approval route does not authorize adding or re-requesting GitHub reviewers.

Record a section's review date and source when materially changing it; do not claim that untouched entries were reverified. The `sync_terminology` skill defines the durable review record and the first-review path when no previous record exists.

Keep each entry's preferred term, definition, usage note, and necessary UI, API, or historical exceptions together. Update any corresponding summary in `AGENTS.md` without creating a second full glossary. Do not synchronize from an external dictionary or silently remove repo-only terms.

For the summary of the most critical terms (core features, Automation Platform terms, terms to avoid), see the [Terminology standards](../../AGENTS.md#terminology-standards) section of AGENTS.md. This file is the full canonical reference.

> **Product name variables**: Product names are defined in `src/data/vars.ts`. When writing new content, use `{VARS.WARP_AGENT_CLI}` (body prose) or `{{WARP_AGENT_CLI}}` (frontmatter) rather than hardcoding product names. See the ["Content variables" section of AGENTS.md](../../AGENTS.md#content-variables) for full usage instructions.

## Core product terms

Naming and formatting reviewed November 10, 2026 against `AGENTS.md` and the approved clarification in docs PR #1012. This is not a re-verification of every technical definition.

- **agent** / **agents** — Coding agents that act on natural-language requests, commands, and code.
  *Usage note:* Lowercase the generic term. Capitalize only as part of a proper feature name, such as "Warp Agent" or "Agent Mode," or to preserve an exact UI string or identifier. Agent names and roles are not bold in prose or list lead terms.

- **Agent Mode** — The mode where Warp interprets your input as a request to an agent (not a shell command).
  *Usage note:* Not "agent mode" or "Agent-mode."

- **Block** / **Blocks** — Warp's structured unit of terminal output and history.
  *Usage note:* Use for navigation, sharing, and "how Warp organizes your terminal."

- **Command** — A shell command you run in the terminal.
  *Usage note:* Keep distinct from "prompt."

- **Prompt** — A natural-language request you give to an agent.
  *Usage note:* Keep distinct from "command."

- **terminal mode** — The mode where Warp interprets your input as shell commands.
  *Usage note:* Use lowercase when contrasting with Agent Mode.

- **Agentic Development Environment** — Warp's product category for professional software development built around a modern terminal and coding agents.

- **Warp** — The agentic development environment for professional developers, built around a modern terminal and AI agents.
  *Usage note:* Use "Warp" for the overall offering, "Warp Terminal" for the terminal experience, "the Warp Agent" for the built-in agent, and "Warp Agent plans" for the subscription family.

## Navigation and UI terms

- **Admin Panel** — The administration interface for a team or Enterprise workspace.
  *Usage note:* Capitalize as a UI name.

- **Agent Management Panel** — The interface for managing agent configurations, permissions, and activity.
  *Usage note:* Capitalize as a UI surface name. Avoid "agent dashboard," "dashboard of agents," or "agent manager."

- **Command Palette** — The searchable menu for actions and navigation in Warp.
  *Usage note:* Capitalize as a UI name.

- **Conversation Panel** — The left sidebar panel in Warp for browsing and switching between agent conversations.
  *Usage note:* Capitalize as a UI surface name.

- **MCP Panel** — The panel in Warp for viewing and managing configured MCP servers.
  *Usage note:* Capitalize as a UI surface name.

- **Session** — A terminal session context (often tied to a tab/pane).
  *Usage note:* Don't use "session" to mean "conversation."

- **Settings** — Warp's configuration interface.
  *Usage note:* Capitalize as a UI name. The Settings sidebar has three **umbrellas** (**Agents**, **Code**, and **Cloud platform**) that expand into subpages — always reference the specific subpage in paths, not the umbrella alone.
  - **Agents** umbrella subpages: **Warp Agent**, **Profiles**, **MCP servers**, **Knowledge**, **Third party CLI agents**.
  - **Code** umbrella subpages: **Indexing and projects**, **Editor and Code Review**.
  - **Cloud platform** umbrella subpages: **Environments**, **API keys**.
  - Deprecated labels to avoid:
    - **Settings** > **AI** — now under the **Agents** umbrella; pick the relevant subpage (**Warp Agent** for the global toggle + Active AI/Input/Voice/Other/Experimental; **Profiles** for permissions and allow/denylists; **Knowledge**; **Third party CLI agents**).
    - **Settings** > **Platform** — now **Settings** > **Cloud platform** > **API keys** for Warp API keys.
    - **Settings** > **Cloud platform** > **Oz Cloud API Keys** — now **Settings** > **Cloud platform** > **API keys**.
    - **Settings** > **MCP Servers** (top-level) — now **Settings** > **Agents** > **MCP servers**.
    - **Settings** > **Environments** (top-level) — now **Settings** > **Cloud platform** > **Environments**.

- **Tab** / **Pane** / **Window** — Warp's layout primitives: tabs within windows; panes are splits inside a tab/window.
  *Usage note:* Use precisely to avoid confusing layouts.

- **Tab Configs** — Reusable TOML-based tab layout definitions that launch preconfigured terminal sessions.
  *Usage note:* Capitalize as a feature name.

- **Launch Configuration** / **Launch Configurations** — The legacy, YAML-based way to save a configuration of windows, tabs, and panes. Replaced by Tab Configs; existing Launch Configurations still work but aren't being extended.
  *Usage note:* Capitalize as a feature name, including in headings ("Creating a Launch Configuration"). Use "Tab Configs" for new content.

- **Vertical Tabs** — The sidebar-based tab management panel that replaces the horizontal tab bar.
  *Usage note:* Capitalize as a feature name.

- **Settings Sync** — Warp feature that syncs supported application settings across your devices.
  *Usage note:* Capitalize as a feature name.

## Agent concepts

- **Cloud Agents** — Agents that run in the cloud on a schedule, trigger, or integration, without interactive input. Managed by the Automation Platform.
  *Usage note:* Use lowercase "cloud agents" in most contexts. Capitalize as "Cloud Agents" only when referring to the product section or feature name.

- **Agent Profiles** — Saved configurations that define how an agent runs (for example, permissions and model selection).
  *Usage note:* Use when describing "choose how your agent behaves."

- **Context** — Inputs attached to a prompt to improve accuracy (files, Blocks, images, URLs, selections).
  *Usage note:* Prefer "attach context" / "add context."

- **Conversation** — A threaded interaction with an agent, including history and attached context.
  *Usage note:* Use "conversation" consistently in product and support content.

- **Global Rules** — Rules that apply across all projects.

- **Permissions** — Controls for what an agent is allowed to do (run commands, edit files, access tools).
  *Usage note:* Use for safety, review, and trust messaging.

- **Project Rules** — Rules that apply within a specific repo, stored in `WARP.md`.

- **Rules** — Saved guidelines that steer how agents respond and behave.
  *Usage note:* Treat as a feature name.

- **Skill** / **Skills** — Reusable instruction packages (`SKILL.md` directories) that agents load on demand to perform specialized tasks.
  *Usage note:* Capitalize when referring to the Warp feature; lowercase for individual skill files or generic skills. **Factory Skills** is the full feature name in factory-specific contexts, not a rename of the general Skills feature.

- **Slash Commands** — Built-in commands you run by typing `/` to trigger actions (or run saved prompts).

- **Agent Memory** — The Automation Platform's persistent, cross-harness memory layer that lets agents read and write durable knowledge across conversations, harnesses, and devices. Currently in research preview.
  *Usage note:* Capitalize as a feature name. Lowercase "memory" only when describing the generic concept (e.g., "the memory layer").

- **Auto-memory** — The Agent Memory setting that automatically creates and attaches a dedicated memory store for an agent.
  *Usage note:* Capitalize as a UI setting name.

- **memory store** — A named collection of memories owned by a user (personal) or team. Multiple agents can share a store, and per-agent attachments control read/write access.
  *Usage note:* Lowercase common noun. Capitalize the first letter only at the start of a sentence or bullet.

- **Handoff** — The feature for moving an agent's work between a local Warp session and the cloud, or continuing a finished cloud run. Supports local-to-cloud, cloud-to-cloud, and cloud-to-local directions.
  *Usage note:* Capitalize as a feature name. Use lowercase "hand off" / "handed off" only as a verb.

- **Active AI** — The feature that proactively surfaces fixes and next actions based on terminal errors, inputs, and outputs. Covers Prompt Suggestions, Next Command predictions, and Suggested Code Diffs.
  *Usage note:* Always capitalize "Active AI" — it is a proper feature name and the label of the Settings toggle. Write the full capability as **Active AI Recommendations**, matching the page title. Lowercase the following word only when it is a plain common noun rather than part of the name, as in "Active AI features" or "the Active AI toggle".

- **Computer Use** — The capability that lets agents interact with a desktop environment (screenshots, clicks, typing) inside a sandboxed cloud environment.
  *Usage note:* Capitalize as a feature name, including in headings ("Enabling Computer Use", "How Computer Use works").

- **Full Terminal Use** — The capability that lets an agent attach to and drive interactive terminal programs (for example `psql`, `vim`, a dev server) by reading live PTY output.
  *Usage note:* Capitalize as a feature name, including in headings.

## Inference configuration

- **personal BYOK** — Provider API keys configured on a user's device for local Warp Agent runs. App and CLI keys are configured separately. Use "personal" when distinguishing these keys from team-managed BYOK.
- **personal custom inference endpoint** — An OpenAI-compatible endpoint configured on a user's device for local Warp Agent runs. Distinguish it from an endpoint configured by a team admin.
- **team-managed API keys and endpoints** — Shared provider configuration that Business and Enterprise admins manage centrally for local and cloud Warp Agent runs. Warp stores the credentials securely; personal-device storage guarantees do not apply.
- **connected subscription** — A provider subscription connected through its own authentication flow, not a provider API key. Verify its model, surface, cloud, billing, and retention support separately from BYOK.
- **third-party harness credentials** — Credentials used by a harness such as Claude Code or Codex. Don't infer their storage or cloud support from personal Warp Agent BYOK behavior.
- **Custom Routers** — Warp feature for defining complexity-based or rule-based model routing across configured inference providers.

Use local versus cloud to describe where a run executes, and interactive versus unattended to describe how the user participates. A local CLI run can be unattended; "interactive requests only" is not a substitute for "local runs only."

## Coding terms (Warp features)

- **Code** — Warp's coding experience for agent-assisted changes (editing, diffs, code review).
  *Usage note:* Use when describing "prompt-to-change" workflows.

- **Codebase Context** — Warp's ability to index a Git-tracked repo so agents can understand the full codebase.
  *Usage note:* Good first-mention explanation: "Codebase Context helps agents find the right files and make accurate repo-wide changes."

- **Code Review** — Warp's diff review experience for inspecting, refining, and applying code changes.
  *Usage note:* Treat as the feature name.

## Warp Drive terms

- **Environment Variable** / **Environment Variables** — Saved environment variables in Warp Drive, shared across sessions and teams.
  *Usage note:* Capitalize when referring to the Warp Drive feature; lowercase when referring to generic shell environment variables.

- **Notebook** / **Notebooks** — Rich documents in Warp Drive for sharing instructions, runbooks, and runnable content.

- **Prompt** / **Prompts** — Saved natural-language prompts in Warp Drive, reusable across conversations.
  *Usage note:* Capitalize when referring to the Warp Drive object type. Use lowercase "prompt" when referring generically to any natural-language request given to an agent.

- **Warp Drive** — Warp's place to save and reuse developer artifacts (Workflows, Notebooks, Prompts, Rules, Environment Variables).
  *Usage note:* Good first-mention explanation: "Warp Drive is where Warp stores reusable pieces of your workflow."

- **Workflow** / **Workflows** — Saved, runnable workflows in Warp Drive (often multi-step command sequences).

## Team and workspace terms

Naming and role definitions reviewed November 19, 2026 against the team/workspace review supplied by the docs maintainer and Admin Panel source. HYC and Isaiah confirmed team-first self-serve terminology and the single-owner distinction; Jason confirmed standard factory-plan roles; Eugene confirmed factory-role definitions. This is not a live-account test or a review of unrelated glossary sections. Plan conditions and action-specific permissions belong in the linked references, not a second entitlement matrix here.

Documentation placement reviewed November 24, 2026 with HYC's feedback and docs-maintainer approval: keep shared definitions here, with product-specific guidance for [Warp Terminal](/knowledge-and-collaboration/teams/), [the Automation Platform](/platform/teams-and-admin-controls/), [Warp Factories](/factories/teams-and-admin-controls/), and [Enterprise administration](/enterprise/team-management/admin-panel/). This placement update does not create separate kinds of Warp teams or change role permissions.

- **role** — A role defines what you can access and which actions you can take in Warp.
  *Usage note:* In team, workspace, and factory access guidance, describe roles in terms of both access and actions, not only administration. A person can have different roles at each scope. Effective permissions also depend on the plan, memberships, and applicable policies. Keep human access roles distinct from agent roles and agent execution permissions. See [Roles and permissions](/knowledge-and-collaboration/roles-and-permissions/).

- **team** — A Warp team groups people and resources so you can manage membership, access, and settings. Team members can share factories, environments, secrets, and Warp Drive content. Teams are available on self-serve and Enterprise plans.
  *Usage note:* Define teams by their organizational purpose: managing membership, access, and settings. Describe resource sharing as something members can do, not the whole definition. Use "team" as the default customer-facing term for self-serve accounts: "your team," "team members," "team owner," and "team admin." Teams also exist within Enterprise workspaces. Use "Choose your team" unless the task needs more context. See [Managing team membership](/knowledge-and-collaboration/teams/).

- **self-serve** — Non-Enterprise access, including free access and paid subscriptions.
  *Usage note:* Does not mean paid, individual, or per-seat billing. Name the product and plan when eligibility matters. Underlying team and workspace roles are always mirrored one-to-one on self-serve; the workspace is hidden from the customer. Do not qualify this as applying only to "supported accounts" or introduce independently managed workspace roles into self-serve instructions.

- **team owner** — The single owner of a self-serve team. Has team-admin authority and can transfer ownership.
  *Usage note:* Adding admins does not add or replace the owner. Use this term for self-serve ownership; do not imply every Enterprise team has an owner. Preserve a legacy Owner label when instructions must identify it.

- **team admin** — Administers one team's membership and configurable settings.
  *Usage note:* Additional admins depend on the plan; they are not Enterprise-only. A team admin cannot transfer ownership. In Enterprise, a team-admin role does not grant workspace-wide administration. See [Roles and permissions](/knowledge-and-collaboration/roles-and-permissions/).

- **team member** — A person who belongs to a team and uses its shared resources within applicable policies.
  *Usage note:* A Member role does not grant administration, but does not mean read-only. Factory access is a separate role.

- **workspace** — A workspace groups one or more teams under a single Enterprise account. Workspace admins manage membership, billing, and company-wide policies across those teams. See [Workspaces for Enterprise teams](/enterprise/team-management/workspaces/).
  *Usage note:* Define workspaces by their Enterprise scope and administration across teams, including accounts with only one team. Keep individual controls such as SSO in the relevant settings explanation rather than the core definition. Reserve workspace and workspace-role terminology for Enterprise explanations. In self-serve instructions, retain "workspace" only to match a literal UI label or explain an actual billing, permission, or policy scope; do not imply it is a second group the customer manages. Lowercase common noun, like "team." Distinguish it from a team's shared workspace in **Warp Drive**, an agent's execution workspace, and third-party workspaces such as a **Slack workspace**.

- **Member** (workspace role) — An Enterprise workspace member without workspace-wide administrative authority.
  *Usage note:* Team membership and roles are separate. A workspace member can administer a particular team without becoming a workspace admin, and is not automatically a member of every team.

- **Admin** (workspace role) — Administers Enterprise workspace membership, billing, and supported settings, and is an admin of every team in that workspace.
  *Usage note:* Includes teams they do not personally belong to. Multiple workspace admins are supported; a team admin administers only their team.

- **Owner** (workspace role) — The single owner of an Enterprise workspace. Has workspace-admin authority and can transfer ownership.
  *Usage note:* Exactly one owner, distinct from additional admins. Use "workspace owner" to distinguish it from a self-serve team owner. See [Workspace roles](/enterprise/team-management/workspaces/#workspace-roles).

- **Factory user** / **Factory User** (factory role) — Can view a factory and run work without directly configuring it.
  *Usage note:* Not a synonym for team member. Preserve the exact capitalization of UI labels (**Factory User** in the Admin Panel dropdown; **Factory user** in factory settings).

- **Editor** / **Factory Editor** (factory role) — Can configure a factory and attach existing resources.
  *Usage note:* Does not grant team or workspace administration. Distinguish a team-wide assignment from access to one factory. Preserve **Factory Editor** when referencing the Admin Panel dropdown label.

- **Admin** (inherited factory access) — Factory administration inherited from the applicable team or workspace owner/admin role.
  *Usage note:* Not independently assigned alongside Factory user and Editor. A factory-role assignment cannot reduce inherited Admin access. See [Managing factory permissions](/factories/permissions/) for plan conditions, defaults, and overrides.

- **Open** (team visibility) — A team any workspace member can see and join immediately. See [Teams inside a workspace](/enterprise/team-management/workspaces/#teams-inside-a-workspace).

- **Hidden** (team visibility) — A team that doesn't appear in team discovery; an admin has to add members directly. See [Teams inside a workspace](/enterprise/team-management/workspaces/#teams-inside-a-workspace).

- **unassigned user** — A workspace member who doesn't belong to a team. Workspace admins manage unassigned users and can set a separate per-user spend limit for them. See [Unassigned users](/enterprise/team-management/workspaces/#unassigned-users).

## Automation Platform terminology

Renamed from "Oz" on 2026-08-18. The `oz` binary and legacy web app retain
their names. No retirement date or replacement command mapping is established
here. See "What still says Oz"; product framing lives in
`.agents/rules/warp-positioning.md`.

### The article rule

"Oz" was a proper noun and read correctly bare. "Automation Platform" is a
common-noun phrase, so it needs a definite article in referential positions.
This is the single most common mistake when writing about the platform.

- **Referential** (the platform as an entity — subject, object, possessor) takes
  "the": "with the Automation Platform", "The Automation Platform provides",
  "the Automation Platform's backend".
- **Attributive** (modifying a following noun) stays bare: "Automation Platform
  settings", "Automation Platform-hosted", "Automation Platform overview".

In docs prose, always write the name as `{VARS.WARP_AUTOMATION_PLATFORM}` (body)
or `{{WARP_AUTOMATION_PLATFORM}}` (frontmatter) rather than the literal string,
and put the article outside the token. `style_lint` enforces both: `hardcoded-var`
catches the literal, `platform-determiner` catches a missing article.

### Warp Agent vs the Automation Platform

- **Warp Agent** — Warp's built-in agent harness. Capitalized, singular, treated as a proper noun. Use "Warp Agent" when specifically referring to the built-in harness, especially when contrasting with third-party agents (Claude Code, Codex, etc.), or when referencing the Settings label (**Settings** > **Agents** > **Warp Agent**). Use lowercase "agent" / "agents" everywhere else.
  *Usage note:* Standardize singular references on **"the Warp Agent"** (or **"The Warp Agent"** at sentence start) rather than `"Warp's Agent"`, `"Warp's agent"`, or `"Warp's own agent"` (confirmed December 1, 2026, `@hongyi-chen`, PR #1123); use `"the Warp Agent harness"` for the server-side runtime. Exemptions: approved plural **"Warp's Agents"** / **"Warp's agents"** (confirmed November 30, 2026, `@hongyi-chen`) alongside generic `"agents"`, possessive modifiers of other nouns or features (`"Warp's Agent Mode"`, `"Warp's Agent Management Panel"`, `"Warp's agent observability"`, `"Warp's agent interface"`, `"Warp's agentic terminal"`), and historical changelog entries.
  *Usage note:* In prose the term takes the definite article — "the Warp Agent". Reserve the bare form for headings, sidebar labels, page titles, and the Settings path. "Runs the Warp Agent" reads correctly; "runs Warp Agent" reads as a different product.
- **The Automation Platform is the platform, not the agent.** Never introduce it as "Warp's agent" or equate the two. The Automation Platform runs and coordinates agents; the Warp Agent is the agent.
- **Warp Agent CLI** — The standalone terminal program (the `warp` binary) that runs the Warp Agent in any terminal, including over SSH and on machines without the Warp app. Documented at `/agents/cli/`.
  *Usage note:* Distinct from the Oz CLI (`oz`), which runs and manages cloud agents. Keep the binaries separate. Verify command equivalence against the current references before changing scripts; a branding change does not establish compatibility, retirement, or a replacement command.
- **Automation Platform** — Warp's programmable platform for running and coordinating agents at scale
- There is typically one Warp environment per user session. The Automation Platform can run many agents concurrently, across machines, repos, and teams.

### Core terms

- **agent** — A combination of agent instructions (skill or prompt), trigger (cron, webhook, manual), environment (local, cloud), profile, and host. Agents can be local or cloud. Use lowercase "agent" in most contexts; use "Warp Agent" only when referring specifically to the built-in Warp harness.
  *Example:* Launch an agent from the CLI, the web app, an API or SDK, or directly inside Warp.

- **cloud agent** — An agent running in the cloud, from a trigger, schedule, or started from someone's local machine.

- **conversation** — An interactive execution lifecycle within the Warp Terminal, regardless of whether it's local or in the cloud.

- **Environment** — The execution context for an agent, including repo access, dependencies, secrets, compute, and runtime configuration.

- **Automation Platform** — Warp's programmable platform for running and coordinating agents at scale.
  *Example:* With the Automation Platform, you can orchestrate multiple agents to automate and parallelize complex workflows.

- **cloud agent dashboard** — The app surface to manage all runs, unified across the Warp app and web.
  *Usage note:* Platform-level default (HYC, 2026-08-17). Use `{VARS.DASHBOARD}`. On pages specifically about a factory, write "factory dashboard" directly. Both are lowercase common nouns, so capitalize only at the start of a sentence or bullet — which the variable cannot do, so reword rather than leading a bullet with it.

- **cloud agent run** — A single execution lifecycle of an agent, including actions, outputs, and logs. Always cloud-based.
  *Usage note:* This is the platform-level default (HYC, 2026-08-17). Use `{VARS.PLATFORM_RUN}`, or "Warp cloud agent run" when you need to disambiguate from another vendor's runs. On pages that are specifically about a factory, write "factory run" directly instead — the variable holds the general term, so it cannot carry that distinction.

- **Oz web app** — The web app for configuring agents and managing runs.
  *Usage note:* Use `{VARS.WEB_APP}` for the legacy standalone surface. Verify a workflow's factory equivalent before retargeting a link; do not globally flip `{VARS.WEB_APP_URL}`.

- **subagent** — A child agent created by a parent agent to parallelize or delegate work.

### Oz CLI commands

- `oz agent run` — Run a local agent
- `oz agent run-cloud` — Run an adhoc cloud agent
- `oz environment create/list/get/update/delete` — CRUD on environments
- `oz integration create` — Install integrations (Slack, Linear)
- `oz run list/get` — Get info on cloud agent runs
- `oz schedule create/list/get/update/delete` — CRUD on scheduled cloud agents
- `oz secret create/list/update/delete` — CRUD on Warp-managed secrets

### Preferred phrases

The platform is not something you address. It runs and coordinates agents; the
agent is what you ask. The older "Ask Oz to..." phrasings worked only because
"Oz" was doing double duty as both platform and assistant, which the rename
ended — "Ask the Automation Platform to..." is plainly wrong. Address the agent.

- ✅ "Ask the agent to..."
- ✅ "Run an agent on the Automation Platform"
- ✅ "The Automation Platform can run this on a schedule"
- ❌ "Ask the Automation Platform to..." — you ask an agent, not a platform

### Terms to avoid

- ❌ "Oz agent" / "Oz agents" → Use "agent" / "agents" (or "Warp Agent" / "Warp Agents" when referring to the built-in harness)
- ❌ "Oz cloud agent" → Use "cloud agent"
- ❌ "Oz subagent" → Use "subagent"
- ❌ "Oz conversation" → Use "conversation"
- ❌ "Ozzies" → Use "agents", "instances", or "subagents"
- ❌ "Deploying an Oz" → Use "Deploying an agent"
- ❌ "The Oz Agent" → Use "the agent" or "the Warp Agent"
- ❌ "Warp's Agent" / "Warp's agent" / "Warp's own agent" → Use "the Warp Agent" (singular built-in harness) or "agents" / "Warp's Agents" (plural). Possessive modifiers of other nouns ("Warp's Agent Mode", "Warp's Agent Management Panel", "Warp's agentic terminal") and historical changelog entries are exempt.
- ❌ "Oz is running" → Use "An agent is running" or "A run is in progress"
- ❌ "AI agents" → Use "agents" (the "AI" prefix is redundant)
- ❌ "Ambient Agents" / "ambient agents" → Use "Cloud Agents" / "cloud agents" ("ambient" is no longer a product term; acceptable only in code identifiers like `AmbientAgentConfig`)
- ❌ "agent identity" / "agent identities" → Use "agent," "agents," or "cloud agent(s)" in user-facing copy. Use legacy API names such as `agent_identity_uid` or `/agent/identities` only when documenting the exact field, path, or compatibility behavior.
- ❌ A bare "Automation Platform" in a referential position → Add "the". See "The article rule" above.
- ❌ The literal string "Automation Platform" in prose → Use `{VARS.WARP_AUTOMATION_PLATFORM}` / `{{WARP_AUTOMATION_PLATFORM}}`.

### What still says Oz

Not every "Oz" in the docs is stale. These names change only when their
specific interface changes, not on an inferred retirement date:

- **The `oz` binary** and every `oz <command>` invocation. Commands inside code
  fences are never rewritten. `{VARS.WARP_AGENT_CLI}` renders "Oz CLI".
- **`oz.warp.dev`** and the Oz v1 web app. `{VARS.WEB_APP}`, `{VARS.WEB_APP_URL}`.
- **`oz-agent-worker`, `oz-agent-action`, `oz-skills`** — repository and package
  names, not product names. These may never change.
- **The `@oz-agent` GitHub handle.** Handles are strings the product owns;
  variabilizing them would silently rewrite a working handle into an invalid
  one. This one keeps its name.
  *The Slack/Linear handle moved from `@Oz` to `@warp` on 2026-08-17. It is
  hardcoded for the same reason — that is what made it a safe one-line change
  when the answer came back, rather than something a variable flip had already
  broken.*
- **Changelog entries.** Historical records of what shipped under the old name.
- **Transition explanations.** Historical product names identify what the reader is moving from; preserve "Transitioning from Oz" and existing Oz workflows.

## Platform terms

- **Warp Platform API** — The HTTP API for sending work to factories and triggering and inspecting cloud agent runs programmatically.
  *Usage note:* Use `{VARS.WARP_PLATFORM_API}` in body prose and `{{WARP_PLATFORM_API}}` in frontmatter.

- **Artifacts** — Saved results and reported output references associated with agent runs: plans, screenshots, uploaded files (including recordings), pull requests, and external references. Uploaded file content is distinct from links to results hosted elsewhere; a sandbox file isn't automatically uploaded. See [Finding and sharing artifacts](/factories/artifacts/).
  *Usage note:* The API uses `PLAN`, `PULL_REQUEST`, `SCREENSHOT`, `FILE`, and `EXTERNAL_REFERENCE`; a recording is a `FILE`, not a separate API type. Capitalize **Artifacts** for a named CLI or storage category; use lowercase for the generic noun. The file-storage category in [self-hosted agent data storage](/factories/self-hosting/data-storage/) doesn't imply Warp stores the contents of linked PRs or issues.
  *Review record:* Artifact entry checked November 20, 2026 against `developers/agent-api-openapi.yaml` at `0074ba82260ecbbbd762e31fb3bb1730e13691ea`; this verifies the published API model, not live navigation or recipient access.

- "Auth" — The agent settings field for choosing or creating the credential (a team-owned secret) a harness uses to authenticate with its provider, matched to that harness's supported credential types (Anthropic keys for Claude Code, an OpenAI key for Codex).
  *Usage note:* Preserve the field label's capitalization and use quotation marks, not bold, when the label is not clickable.

- "Harness" — The agent runtime that executes a cloud agent's work, such as Warp Agent, Claude Code, or Codex. Configurable per agent, independent of the platform features (triggers, environments, secrets, observability) around the run.
  *Usage note:* Use the quoted label "Harness" for a non-clickable field name; lowercase "harness" as a generic noun.

- **Host** — Where a task executes (Warp-hosted or customer-hosted).

- **Integration** / **Integrations** — Configured connections between Warp and external tools (Slack, Linear, GitHub Actions) that trigger runs and post results back.
  *Usage note:* Use for the configured connection, not "plugin."

- "Model" — The agent settings field for choosing which model a harness runs. Options come from the selected harness's own catalog, not Warp's, so changing harness clears the model and auth selections.
  *Usage note:* Preserve the field label's capitalization and use quotation marks, not bold, when the label is not clickable.

- **Outputs** — What a run produces (PRs, messages, reports, transcripts).

- **Run** — The tracked unit of work for a run, including status and outputs.
  *Usage note:* Use when describing observability, history, and auditability.

- **SDK** — Official client libraries for the Warp Platform API (for example, TypeScript SDK, Python SDK).
  *Usage note:* Spell out the language on first mention.

- **Trigger** — The event that starts a run (Slack mention, schedule, CI event, API call).

- **Warp-hosted** — Executing or stored on Warp-managed infrastructure, as opposed to self-hosted (customer infrastructure). Hyphenate as a compound adjective ("Warp-hosted execution", "Warp-hosted storage", "Warp-hosted agents").

- **Warp CLI** — Ambiguous since the Warp Agent CLI launched; avoid the bare term. Use "Oz CLI" for the `oz` binary that runs and manages cloud agents (formerly called `warp-cli`), or "Warp Agent CLI" for the `warp` binary that runs the Warp Agent in any terminal.

- **Automation Platform** — Warp's cloud agent platform, covering environments, integrations, orchestration, self-hosting, and the Warp Platform API and SDKs. Renamed from "Oz" on 2026-08-18.
  *Usage note:* See "Automation Platform terminology" above for the full entry and the article rule. Always write it as `{VARS.WARP_AUTOMATION_PLATFORM}` / `{{WARP_AUTOMATION_PLATFORM}}`, never as a literal string, so a future rename stays a one-line change.

- **Direct backend** — The self-hosted worker backend that runs cloud agent tasks directly on the worker host, without Docker or Kubernetes. One of three self-hosting backends alongside the Docker and Kubernetes backends.
  *Usage note:* Capitalize "Direct" as part of the compound proper term, including in headings ("Start the worker with the Direct backend"); lowercase "backend" as the common noun.

## Warp Factories terminology

Naming and formatting reviewed November 10, 2026 against `AGENTS.md` and `.agents/rules/warp-positioning.md`. Literal UI spelling is preserved; the formatting corrections do not certify interface availability.

Capitalization reviewed December 7, 2026 for the feature/resource distinctions below. Rachael reported approval of the matrix from HYC and Chris M on December 4 and Dushka and Ben on December 7. This records naming approval, not a re-verification of technical definitions or every glossary entry. Ben's Metrics correction was checked against the production-delivered web client and directly confirmed by Rachael in the signed-in production desktop web app on December 7.

### The platform/factory rule

**Warp Factories** names the infrastructure platform and is always written in
full. An individual **factory** is a common noun and is always lowercase. A bare
capitalized **Factory** is never a proper noun. Follow
`.agents/rules/warp-positioning.md` for positioning.

- ✅ "Warp Factories is in Early Access" (the platform name; verify availability separately)
- ✅ "your factory", "each factory's agents", "set up a factory" (an instance)
- ✅ "factory dashboard", "factory run", "factory agents", "factory definition"
- ❌ "the Factory", "your Factory", "Factory runs", "Factory metrics"
- ❌ "Factories" on its own to mean the platform — write "Warp Factories"

Sentence-initial capitals are positional, not proper nouns: a heading, sidebar
label, or page title may begin "Factory agents" or "Factory dashboard" for the
same reason it would begin "Cloud agents." The rule governs mid-sentence prose.

Verbatim product strings are quoted as they ship, even when they break the rule.
The setup wizard currently renders "Factory name", "Add your Factory to your
team", and "Factory running!", and the sidebar renders **Factory definition**.
Docs match the screen; the fix belongs in the app.

- **Warp Factories** — Warp's infrastructure platform on which teams build and operate their own software factories.
  *Usage note:* Capitalize both words as the platform name; plural "Factories." Always write it in full — never a bare "Factory" or "Factories." Distinct from "software factory" (see below), the generic industry term for the pattern.

- **software factory** — The generic, lowercase industry term for a system of development workflows that automates parts of the software development lifecycle.
  *Usage note:* Lowercase when used generically ("a software factory," "cloud software factories"). A team can build one on Warp Factories; the term does not require every lifecycle stage.

- **factory** — An individual software factory a team configures on Warp Factories infrastructure.
  *Usage note:* Lowercase common noun ("your factory," "set up a factory"). Describe configured workflows, not a team of agents. Preserve literal agent role names, including foreman.

- **factory definitions as code** — The practice of specifying a factory's repos, agent roles, skills, MCPs, and permissions as version-controlled code, similar to infrastructure-as-code. Enables rollback, canarying, and agentic self-improvement of the factory itself.

- **work item** — A unit of work moving through a factory (for example an issue, ticket, or triggered task) as it passes through the factory's stages.
  *Usage note:* The canonical term across the docs. Factory MCP calls the same thing a **task** (see below); prefer "work item" everywhere except when documenting Factory MCP's own tools and parameters.

- **task** (Factory MCP) — Factory MCP's name for a work item. The MCP tools are named for it (`send_task`, `get_task`, `complete_task`), so the term is unavoidable on that page.
  *Usage note:* Not a second concept. Use "task" only where the MCP surface forces it, and say once on the page that a task is the factory's work item. Never introduce "task" as a distinct unit of work.

- **stages** — The phases a work item moves through, named as the factory dashboard's **Activity** view names them: **Triage**, **Planning**, **Building**, and **Reviewing**, plus the terminal stages **Complete** and **Cancelled**.
  *Usage note:* Stage names are not agent names. The spec agent works the planning stage, the implement agent works the building stage, and the review agent works the reviewing stage. Use lowercase for stages in explanatory prose. Preserve the displayed spelling and capitalization when referencing exact UI labels, filters, or status values; sentence-initial and diagram labels may also begin with capitals. Write agents with their own names (triage, spec, implement, review).

- foreman agent — The foreman is the agent that coordinates a factory's work and communicates with you. It delegates work to other agents, asks for your decisions when needed, and returns results.
  *Usage note:* Lowercase "foreman" in prose and leave the name unbolded, including in list lead terms. The foreman is an agent inside a factory, not the factory itself — never use the two interchangeably, and never call the foreman "the factory" even though setup gives them the same name by default.

- "Foreman name" / `alias` — The handle a team @-mentions to reach a factory's foreman from Slack and Linear. The factory dashboard labels the field "Foreman name" under **Settings** > **Identity**; the definition file key is [`alias`](/factories/factory-as-code/#alias).
  *Usage note:* Use quotation marks, not bold, for the non-clickable field label "Foreman name", and use `alias` when referring to the definition key. Factory setup defaults it to the factory's name, so the two usually match — say so wherever a reader could mistake the handle for the factory itself. This collision is the main reported source of foreman/factory confusion.

- **Factory Blueprints** — The feature for defining how work moves through a factory, with stages, assigned workers, transitions, and gates.
  *Usage note:* Use **Factory Blueprints** for the feature name, page title, and first mention on pages that introduce the feature. The contextual docs sidebar label can be **Blueprints**. Once context is clear, use lowercase "blueprint" or "blueprints" for individual items (for example, "Factory Blueprints define how work moves through your factory... Choose a blueprint..."). Keep generic uses lowercase, and keep existing URLs (`/factories/blueprints/`) and code identifiers (`blueprint`) intact.

- **Factory MCP** — The MCP server that lets any coding agent or MCP client interact with a factory: push work in, pull status, or guide sessions.
  *Usage note:* Capitalize both words as the feature's own shipped name — the server registers as `warp-factory` and its skill calls itself "the Warp Factory MCP." Do not generalize the exception to generic phrases.

- **Factory Workers** — Configured agents assigned to run stages in a factory.
  *Usage note:* Capitalize **Factory Workers** (capital `F`, capital `W`) as the feature name; lowercase "worker" or "workers" for individual generic instances once context is clear. Confirmed November 30, 2026 (`@hongyi-chen`).

- **Factory Skills** — The feature for giving factory workers reusable instruction packages.
  *Usage note:* Capitalize the full feature name when introducing or naming it. Lowercase individual "skill"/"skills" and generic phrases such as "your factory's skills." Use **Skills** as the contextual docs sidebar label. Keep `SKILL.md`, skill IDs, paths, and the general Skills feature name unchanged.

- **Factory Automations** — The feature for starting factory work from connected-tool events and schedules.
  *Usage note:* Capitalize the full feature name; lowercase individual "automation"/"automations." Write "Use Factory Automations" but "edit your factory's automations." Use **Automations** as the contextual docs sidebar label. The resource definition below and the Automation Platform name are unchanged.

- **Factory Components** — Reusable factory configuration that a factory can import, extend, customize with parameters and overrides, and update across factories. Warp-hosted components cover blueprints and workers; Enterprise teams can also host their own blueprints, workers, settings, runners, automations, scorers, routers, and skills in GitHub, GitLab, or Azure DevOps repositories.
  *Usage note:* Capitalize both words as the product name and use plural agreement: "Factory Components give," "Factory Components are," and "Factory Components provide," not "gives," "is," or "provides." Keep individual "component"/"components," "shared blueprint"/"hosted blueprint," and "shared worker"/"hosted worker" lowercase. Never use "catalog" to name this feature in public documentation. Use **Factory Components** as the docs sidebar group label, with contextual child labels (**Overview & Warp-hosted** and **Hosting your own**). Preserve existing URLs, repository names, and API identifiers.
  *Review record:* Name, capitalization, and plural agreement confirmed by Rachael Renk on December 18, 2026; broadened on December 22, 2026 to cover hosting your own components and all v1alpha1 component kinds from #1263. This naming correction does not reverify technical behavior or availability.

- **`warp-factory`** — The conventional key for the Factory MCP server in an MCP client's configuration, as in `claude mcp add ... warp-factory` or a `"warp-factory": { "url": ... }` entry.
  *Usage note:* A name the reader chooses in their own client, not a Warp-owned identifier, and unrelated to a factory's name or a foreman's handle. Always code-formatted. Do not write it as `@warp-factory`, and do not introduce it as if it names a factory. Note that the same string also appears in the `warp-factory-examples` repository name and in an example IAM role — those are unrelated.

- **factory dashboard** / **Metrics** — The web app surface for operating a single factory: its work items, runs, agents, automations, and settings.
  *Usage note:* Lowercase "factory dashboard" for the overall surface. **Metrics** is the named metrics page inside it; bold **Metrics** when identifying the clickable page. Do not replace generic dashboard references with Metrics. Preserve existing `/dashboard` routes and code identifiers. Match literal labels in surface-specific instructions rather than assuming every interface uses the desktop name. Replaced "control room," a docs-only coinage that appeared nowhere in the product.
  *Verification note:* The production web client's desktop navigation uses Metrics; its responsive mobile-browser navigation code retains Dashboard. This is a web-layout distinction, not evidence about the separate native mobile app's availability.

- **Benchmarks** — The feature for comparing agent configurations on fixed tasks.
  *Usage note:* Capitalize the named feature or exact page label. Lowercase individual "benchmark"/"benchmarks" and "benchmark suite": "Use Benchmarks" but "create a benchmark suite." Do not introduce "Factory Benchmarks" as a feature name; preserve literal API names and paths.

- **webhook** / **Webhook** — A factory resource with a name, authentication mode, secret, and ingress URL that receives external HTTP events and triggers automations.
  *Usage note:* Lowercase in prose; capitalize when quoting UI labels.

- **automation** — A factory resource, defined by an `automations/<name>/automation.md` file, that starts runs on one or more triggers (a connected-tool event or a schedule) and routes them to a chosen agent, with optional filters and execution overrides.
  *Usage note:* Lowercase common noun. Distinct from the **Automation Platform**, the product; and from a **trigger**, the event that fires an automation.

- **runner** — A factory resource, defined by a `runners/<name>.yaml` file, that defines the compute a run executes on: operating system, architecture, sandbox image, and instance shape. Agents and automations select a runner by name, or inherit the factory's default.
  *Usage note:* Lowercase common noun. Scoped to a factory's definition; distinct from the general [cloud agent runner](/factories/runners/) reference, which covers the same concept for standalone cloud agents outside a factory.

- **Scorer** / **Scorers** — A configured LLM judge, scoped per factory to chosen agents and sampled at a set rate, that classifies completed runs against criteria you write, such as "did the agent run the tests before opening a PR?" A Scorer assigns a label (a classification with a score), not a freeform numeric grade. Feeds the **Metrics** page's Scorer cards, benchmarks, and Self-improvement.
  *Usage note:* Capitalize "Scorer"/"Scorers" when referring to the feature or a configured instance ("create a Scorer," "Scorer cards"); lowercase only for a generic instance count or file listing ("two scorers," alongside "skills" in an example tree). Say "classify," never "grade" — the docs draw this distinction deliberately. The unit a Scorer evaluates is a **run** (a single agent execution), not a "conversation" or "completed work." `measure-and-improve/scorers.mdx` is the canonical page for what a Scorer is and how to configure one; other pages link there rather than repeating the definition.

- **Self-improvement** — The factory dashboard view listing pull requests proposed to improve a factory's configuration based on Scorer results.
  *Usage note:* Capitalize when referencing the dashboard page or feature name.

*Glossary additions reviewed November 30, 2026 against existing published docs (`warpdotdev/docs@16b339f5`) during the full docs audit (`#1107`); this covers only the added entries (`Agentic Development Environment`, `Conversation Panel`, `MCP Panel`, `Settings Sync`, `Skill`/`Skills`, `Auto-memory`, `Custom Routers`, `Factory User`, `Factory Editor`, `Dashboard`, `Webhook`, `Scorers`, `Self-improvement`) and does not re-verify unrelated entries.*

- **AI sovereignty** — Warp Factories' positioning around customer ownership and control of inference, hosting, and data exhaust (agent conversations, evals, memories) for their factory.

## Technical terms

- **AI** — not "A.I." Normalize all instances to "AI."
- **allowlist** / **denylist** — use instead of "whitelist" / "blocklist"
- **codebase** — one word, lowercase (unless part of a feature name like "Codebase Context")
- **command-line** — hyphenated when used as an adjective
- **Git repository** or **repo** — not "git repository" (capitalize "Git")
- **macOS** — not "Mac OS" or "Mac"
- **Zero Data Retention (ZDR)** — Warp's agreements with contracted LLM providers not to train on or retain customer data. Capitalize as a proper term, including in headings ("Zero Data Retention (ZDR)"); keep the "(ZDR)" acronym on first mention in a section.
- **SSO (Single Sign-On)** — Authentication through an organization's identity provider (Okta, Microsoft Entra ID, Google Workspace, or any SAML 2.0/OIDC provider). Always capitalize the acronym "SSO"; capitalize "Single Sign-On" when spelled out as the feature name.
- **Bring Your Own LLM (BYOLLM)** — Warp Enterprise's routing of agent inference through a customer's own cloud infrastructure (AWS Bedrock or Google Cloud via Gemini Enterprise). Capitalize as a proper feature name, including in headings; keep the "(BYOLLM)" acronym on first mention in a section. Distinct from provider API-key BYOK, which can be personal or team-managed. Verify cloud support for each BYOLLM provider rather than treating them as interchangeable.

## Branded and informal terms

- **Warpify** / **Warpification** — Productized terms for enabling Warp features in SSH and subshell sessions.
  *Usage note:* Acceptable in docs. Used across Warpify documentation and changelogs.

- ❌ **Warping** — Avoid ad-hoc verbing ("Warping into a session"). Use "using Warp" or the specific action ("open in Warp," "enable Warpify").

- ❌ **YOLO mode** — Avoid in formal docs and UI copy. Prefer "Run until completion" or "Full autonomy." Acceptable only as a colloquial parenthetical if absolutely necessary.

## Open source

- **`warpdotdev/warp`** — The public, open source repository for Warp's client at [github.com/warpdotdev/warp](https://github.com/warpdotdev/warp). Use this as the canonical link when pointing readers at the source code.
  *Usage note:* Lowercase `warp` in the repo path. The display org/name appears in code-formatting; do not write "`Warpdotdev/Warp`" or "`warpdotdev/Warp`."

- **AGPL v3** — The license under which Warp's client is published.
  *Usage note:* Write as "AGPL v3," not "AGPLv3," "AGPL-3.0," or "GNU AGPLv3." Link the first mention to the `LICENSE` file in the repo.

- **open source** — Preferred phrasing when describing Warp.
  *Usage note:* Lowercase "open source" (no hyphen) in prose, except in quoted feature names. Both "Warp is an open source Agentic Development Environment" and "Warp's client is open source under AGPL v3" are acceptable. Use the shorter framing for landing pages and marketing-adjacent copy; use the longer framing when the client/server distinction matters (security pages, contributor docs).

- **`warp-oss`** / **WarpOss** — The OSS build identity. Lowercase `warp-oss` for the binary, CLI references, and per-channel data dirs (`~/.warp-oss` on macOS, `~/.local/share/warp-oss` on Linux, `AppData\warp\WarpOss` on Windows). CamelCase `WarpOss` for the macOS app bundle name.
  *Usage note:* Use only when documenting self-built binaries or the OSS channel. Do not use for the official Warp app.

- ❌ **OpenWarp** — Pre-launch internal codename for the OSS build. Replaced by `warp-oss` / `WarpOss` in 2026-04. Do not use anywhere in docs.

## Billing and credits

Plan-family naming reviewed November 24, 2026 against HYC's PR #1067 review and the pricing page, with docs-maintainer approval. This naming update does not change eligibility or funding rules.

- **Warp Agent plans** — The Free, Build, Max, Business, and Enterprise plan family for agent usage and included product features. Keep local versus cloud eligibility explicit; factory plans are separate.
- **Warp Factories plans** — Plans for factory workflows, separate from Warp Agent plans.
- **Product-qualified plans** — Prefer named tiers such as “the Build plan” once the page, heading, or surrounding prose establishes the plan family. Use “Warp Agent plans” or “Warp Factories plans” to establish scope or distinguish the offerings; do not repeat the family on every eligibility, funding, upgrade, or membership reference. When context alone is ambiguous, write “the Enterprise plan for Warp Factories,” not “Warp Factories Enterprise.” Keep each family's plans in separate sections or table columns; never blend names such as “Business, Scale, and Enterprise” into one list. Keep Enterprise contract exceptions and local versus cloud eligibility and billing explicit; shortening a plan reference does not change those rules.
- **usage** — the general term for metered inference, Warp-hosted compute, and platform activity. Explain dollars versus credits when that distinction affects the task; use ordinary plan names elsewhere.
- **usage balance** — usage available to the user or team billed for the work, subject to the applicable billing rules.
  *Usage note:* Use "add usage" for the action of funding the balance, with "if needed" when an existing allowance may cover the work. Do not imply that every workflow uses a shared team balance or requires a new purchase.
- **included usage** — the allowance included with a plan; distinguish it from purchased usage and contract-specific pools.
- **purchased usage** — additional usage bought on an eligible plan. Distinguish the usage added to the balance from the payment amount.
- **dollar usage** — a usage balance expressed in US dollars, not the subscription price or necessarily the amount paid for a purchase.
- **purchase premium** — an additional payment cost when buying usage. Distinguish it from inference rates; don't describe it as an extra multiplier on each model call.
- **Add-on Credits** — preserve this exact capitalization when quoting a shipped UI label or referring to a purchase shown in credits. Use "purchasing additional usage" for general guidance.
- **auto-reload** — purchases the selected usage amount when the available balance runs low, subject to purchase controls. Do not make a credit threshold universal across billing units.
- **monthly spend limit** — the team's control on additional usage purchases and auto-reloads. Match **Monthly spend limit** in UI instructions and preserve legacy anchors that use "monthly purchase limit." It is not an Enterprise consumption cap, a limit on spending an existing balance, or a guaranteed ceiling on payments or the whole invoice.
- **Enterprise spending limits** — contract-specific controls on cloud, local, total, and per-user usage. Don't describe self-serve purchase controls as these separate consumption limits.
- **compute usage** / **platform usage** — charge components, not necessarily separate balances. Platform usage measures billable agent time.
- **credits**, **compute credits**, **cloud agent credits**, **platform credits**, **Warp credits** — use when an account bills in credits, for credit display units, and for exact UI labels. Keep common nouns lowercase; do not use the "AI credits" prefix.
- **public identifiers** — retain credit-named API fields, error codes, CLI labels, and published URLs. A billing-unit change is not an identifier rename.

### Billing usage notes

- Keep current prices and purchase amounts on [Warp pricing](https://www.warp.dev/pricing). Link from the canonical billing pages; summaries and FAQs link to those pages rather than copying tables or contract rules.
- Use "conversation usage" for the concept, and quote **Credit usage** when identifying the `/statusline` item. A credits/dollars display preference changes presentation, not charges, and isn't available on every account or surface.
- Keep inference rates, purchase prices, included allowances, and recorded usage charges separate. "Public API rates" describes Warp-provided inference on eligible plans, not every cost on the invoice.

## External product names

- **Codex** — OpenAI's coding agent, available in Warp as a local CLI agent and as a third-party cloud harness in the Automation Platform.
  *Usage note:* Capitalize as the product name, matching OpenAI's own branding.
- **GitHub Actions** — capitalize "GitHub"
- **GitHub App** — GitHub's installation/auth mechanism used for repo access in integrations
- **Linear** — capitalize
- **Slack** — capitalize
- **Bitbucket Data Center** — Atlassian's official self-hosted Bitbucket edition name (alongside Bitbucket Server and Bitbucket Cloud). Capitalize all three words, including in headings ("Bitbucket Data Center / Server").
- **Workload Identity Pool and Provider** — GCP's IAM resources for federating external identities. Capitalize as GCP's official term, including in headings.
- **Workload Identity Federation** — GCP's mechanism for granting external identities access without a long-lived service account key. Capitalize as GCP's official term, including in headings.
- **AWS S3** — Amazon's S3 object storage service, one of the providers for [self-hosted agent data storage](/factories/self-hosting/data-storage/). Warp's Admin Panel labels this option "AWS S3" to match its sibling entries (Google Cloud Storage, Azure Blob Storage); use "AWS S3" in Warp UI and docs contexts, and "Amazon S3" only when naming AWS's own documentation.
- **Google Cloud Storage** — Google's object storage service, one of the providers for [self-hosted agent data storage](/factories/self-hosting/data-storage/).
- **Azure Blob Storage** — Microsoft Azure's object storage service, one of the providers for [self-hosted agent data storage](/factories/self-hosting/data-storage/).
