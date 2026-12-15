# Automation Platform to Factories IA Migration Spec

## Summary

Migrate the documentation under the top-level **Automation Platform** tab (`src/content/docs/platform/`, 34 pages) into the **Factories** tab (`src/content/docs/factories/`), then retire the **Automation Platform** tab. Break the Automation Platform concepts apart so shared infrastructure, integrations, observability, and support pages slot into existing **Factories** sections, overlapping pages merge into their canonical **Factories** owners without losing unique standalone details, and genuinely standalone cloud-agent workflows live in a dedicated **Cloud agents** subsection under **Factories**.

All customer-facing content produced from this spec must follow `.agents/references/compliance-claims-policy.md` (Warp is not HIPAA compliant; omit HIPAA and never imply HIPAA support; omit unsupported compliance claims), `AGENTS.md`, `.agents/references/terminology.md`, and `.agents/rules/warp-positioning.md`.

---

## Complete Inventory of `Automation Platform`

Audit date: 2026-12-15 against `warpdotdev/docs@main`.

* **Total MDX files under `src/content/docs/platform/`**: **34**
* **Unlinked / orphan files under `src/content/docs/platform/`**: **0** (every file on disk appears in `id: 'platform'` in `src/sidebar.ts`)
* **External `link:` entries currently in `id: 'platform'`**: **5**
  1. `Skills for agents` -> `/agents/capabilities/skills/#running-agents-from-skills` (stays in `Agents`; linked from `factories/cloud-agents/index.mdx`)
  2. `Environments` -> `/factories/environments/` (already native under `Factories > Infrastructure > Hosting`)
  3. `Agent harnesses` -> `/factories/harnesses/` (already native under `Factories > Factory configuration`)
  4. `MCP servers` -> `/factories/mcp/` (already native under `Factories > Factory configuration`)
  5. `API & SDKs` -> `/factories/developer-tools/` (already native under `Factories > Developer tools`)
* **Cross-listed page**: `platform/transitioning-from-oz.mdx` already appears in both `id: 'factories'` (`src/sidebar.ts:607`) and `id: 'platform'` (`src/sidebar.ts:677`).

| # | Current file (`src/content/docs/...`) | Current URL | Words | Disposition | Target URL |
| --- | --- | --- | --- | --- | --- |
| 1 | `platform/overview.mdx` | `/platform/overview/` | 808 | Retire & redirect | `/factories/` |
| 2 | `platform/transitioning-from-oz.mdx` | `/platform/transitioning-from-oz/` | 428 | Slot into `Plans & support` (move file) | `/factories/transitioning-from-oz/` |
| 3 | `platform/architecture.mdx` | `/platform/architecture/` | 1,964 | Slot into `Infrastructure` | `/factories/architecture/` |
| 4 | `platform/index.mdx` | `/platform/` | 1,015 | Move to `Cloud agents` subsection | `/factories/cloud-agents/` |
| 5 | `platform/quickstart.mdx` | `/platform/quickstart/` | 603 | Move to `Cloud agents` subsection | `/factories/cloud-agents/quickstart/` |
| 6 | `platform/agents.mdx` | `/platform/agents/` | 986 | Move to `Cloud agents` subsection | `/factories/cloud-agents/accounts/` |
| 7 | `platform/secrets.mdx` | `/platform/secrets/` | 1,181 | Slot into `Infrastructure > Secrets` | `/factories/secrets/standalone-and-cli/` |
| 8 | `platform/integrations/azure-devops.mdx` | `/platform/integrations/azure-devops/` | 841 | Merge into existing Factories page & redirect | `/factories/integrations/azure-devops/` |
| 9 | `platform/integrations/bitbucket.mdx` | `/platform/integrations/bitbucket/` | 1,322 | Slot into `Integrations > Code forges` | `/factories/code-forges/bitbucket/` |
| 10 | `platform/integrations/gitlab.mdx` | `/platform/integrations/gitlab/` | 966 | Merge into existing Factories pages & redirect | `/factories/integrations/gitlab/` |
| 11 | `platform/integrations/cloud-providers.mdx` | `/platform/integrations/cloud-providers/` | 1,860 | Slot into `Infrastructure > Secrets` | `/factories/secrets/cloud-providers/` |
| 12 | `platform/viewing-cloud-agent-runs.mdx` | `/platform/viewing-cloud-agent-runs/` | 949 | Slot into `Management & observability` | `/factories/session-sharing/` |
| 13 | `platform/managing-cloud-agents.mdx` | `/platform/managing-cloud-agents/` | 1,356 | Slot into `Management & observability` | `/factories/managing-cloud-agents/` |
| 14 | `platform/oz-web-app.mdx` | `/platform/oz-web-app/` | 1,983 | Move to `Cloud agents` subsection | `/factories/cloud-agents/oz-web-app/` |
| 15 | `platform/handoff/index.mdx` | `/platform/handoff/` | 764 | Move to `Cloud agents > Handoff` | `/factories/cloud-agents/handoff/` |
| 16 | `platform/handoff/local-to-cloud.mdx` | `/platform/handoff/local-to-cloud/` | 995 | Move to `Cloud agents > Handoff` | `/factories/cloud-agents/handoff/local-to-cloud/` |
| 17 | `platform/handoff/cloud-to-cloud.mdx` | `/platform/handoff/cloud-to-cloud/` | 906 | Move to `Cloud agents > Handoff` | `/factories/cloud-agents/handoff/cloud-to-cloud/` |
| 18 | `platform/handoff/snapshots.mdx` | `/platform/handoff/snapshots/` | 1,821 | Move to `Cloud agents > Handoff` | `/factories/cloud-agents/handoff/snapshots/` |
| 19 | `platform/access-and-identity.mdx` | `/platform/access-and-identity/` | 2,276 | Move to `Cloud agents` subsection | `/factories/cloud-agents/access-and-identity/` |
| 20 | `platform/faqs.mdx` | `/platform/faqs/` | 1,560 | Slot into `Plans & support` | `/factories/faqs/` |
| 21 | `platform/unmanaged-execution.mdx` | `/platform/unmanaged-execution/` | 924 | Slot into `Infrastructure > Hosting` | `/factories/unmanaged-execution/` |
| 22 | `platform/integrations/index.mdx` | `/platform/integrations/` | 442 | Retire & redirect | `/factories/connect-your-factory/` |
| 23 | `platform/triggers/scheduled-agents.mdx` | `/platform/triggers/scheduled-agents/` | 1,971 | Move to `Cloud agents > Scheduled agents` | `/factories/cloud-agents/scheduled-agents/` |
| 24 | `platform/triggers/scheduled-agents-quickstart.mdx` | `/platform/triggers/scheduled-agents-quickstart/` | 747 | Move to `Cloud agents > Scheduled agents` | `/factories/cloud-agents/scheduled-agents/quickstart/` |
| 25 | `platform/integrations/quickstart.mdx` | `/platform/integrations/quickstart/` | 646 | Retire & redirect | `/factories/integrations/slack/` |
| 26 | `platform/integrations/slack.mdx` | `/platform/integrations/slack/` | 1,313 | Merge into existing Factories page & redirect | `/factories/integrations/slack/` |
| 27 | `platform/integrations/linear.mdx` | `/platform/integrations/linear/` | 1,064 | Merge into existing Factories page & redirect | `/factories/integrations/linear/` |
| 28 | `platform/integrations/jira.mdx` | `/platform/integrations/jira/` | 1,211 | Merge into existing Factories page & redirect | `/factories/integrations/jira/` |
| 29 | `platform/integrations/github.mdx` | `/platform/integrations/github/` | 2,575 | Merge into existing Factories page & redirect | `/factories/integrations/github/` |
| 30 | `platform/integrations/github-actions.mdx` | `/platform/integrations/github-actions/` | 1,542 | Slot into `Integrations > GitHub Actions` | `/factories/integrations/github-actions/` |
| 31 | `platform/integrations/quickstart-github-actions.mdx` | `/platform/integrations/quickstart-github-actions/` | 638 | Slot into `Integrations > GitHub Actions` | `/factories/integrations/quickstart-github-actions/` |
| 32 | `platform/orchestration/index.mdx` | `/platform/orchestration/` | 2,036 | Move to `Cloud agents > Multi-agent orchestration` | `/factories/cloud-agents/orchestration/` |
| 33 | `platform/orchestration/multi-agent-runs.mdx` | `/platform/orchestration/multi-agent-runs/` | 1,669 | Move to `Cloud agents > Multi-agent orchestration` | `/factories/cloud-agents/orchestration/multi-agent-runs/` |
| 34 | `platform/teams-and-admin-controls.mdx` | `/platform/teams-and-admin-controls/` | 1,565 | Merge into existing Factories page & redirect | `/factories/teams-and-admin-controls/` |

**Disposition totals**: 3 Retire & redirect · 7 Merge & redirect · 11 Slot into existing Factories sections · 13 Dedicated `Cloud agents` subsection = **34 pages**.

---

## Before-and-After Sidebar Tree

### Before: `Automation Platform` tab (`id: 'platform'`, retired after migration)

```text
Automation Platform (/platform/overview/)  [RETIRED TAB]
├── Overview
│   ├── Overview (platform/overview)                         ──▶ [RETIRED -> /factories/]
│   ├── Transitioning from Oz (platform/transitioning-from-oz) ──▶ [MOVED -> Factories > Plans & support]
│   └── Architecture (platform/architecture)                 ──▶ [MOVED -> Factories > Infrastructure]
├── Cloud Agents
│   ├── Overview (platform/index)                            ──▶ [MOVED -> Factories > Cloud agents]
│   ├── Quickstart (platform/quickstart)                     ──▶ [MOVED -> Factories > Cloud agents]
│   ├── Agent configuration
│   │   ├── Cloud agent accounts (platform/agents)           ──▶ [MOVED -> Factories > Cloud agents]
│   │   ├── Skills for agents [link -> /agents/...]          ──▶ [DROPPED; linked from Cloud agents overview]
│   │   ├── Secrets (legacy) (platform/secrets)              ──▶ [MOVED -> Factories > Infrastructure > Secrets]
│   │   ├── Environments [link -> /factories/environments/]  ──▶ [ALREADY IN Factories > Infrastructure > Hosting]
│   │   ├── Agent harnesses [link -> /factories/harnesses/]  ──▶ [ALREADY IN Factories > Factory configuration]
│   │   ├── MCP servers [link -> /factories/mcp/]            ──▶ [ALREADY IN Factories > Factory configuration]
│   │   ├── Code forges
│   │   │   ├── Azure DevOps (platform/integrations/azure-devops) ──▶ [MERGED -> Factories > Integrations > Code forges > Azure DevOps]
│   │   │   ├── Bitbucket (platform/integrations/bitbucket)       ──▶ [MOVED  -> Factories > Integrations > Code forges > Bitbucket]
│   │   │   └── GitLab (platform/integrations/gitlab)             ──▶ [MERGED -> Factories > Integrations > Code forges > GitLab + Other code forges]
│   │   └── Cloud-provider access (platform/integrations/cloud-providers) ──▶ [MOVED -> Factories > Infrastructure > Secrets]
│   ├── Management & observability
│   │   ├── Session sharing (platform/viewing-cloud-agent-runs)   ──▶ [MOVED -> Factories > Management & observability]
│   │   ├── Managing cloud agents (platform/managing-cloud-agents) ──▶ [MOVED -> Factories > Management & observability]
│   │   └── Oz web app (platform/oz-web-app)                 ──▶ [MOVED -> Factories > Cloud agents]
│   ├── Handoff
│   │   ├── Overview (platform/handoff)                      ──▶ [MOVED -> Factories > Cloud agents > Handoff]
│   │   ├── Local to cloud (platform/handoff/local-to-cloud) ──▶ [MOVED -> Factories > Cloud agents > Handoff]
│   │   ├── Cloud to cloud (platform/handoff/cloud-to-cloud) ──▶ [MOVED -> Factories > Cloud agents > Handoff]
│   │   └── Snapshots (platform/handoff/snapshots)           ──▶ [MOVED -> Factories > Cloud agents > Handoff]
│   ├── API & SDKs [link -> /factories/developer-tools/]     ──▶ [ALREADY IN Factories > Developer tools]
│   ├── Cloud run access and identity (platform/access-and-identity) ──▶ [MOVED -> Factories > Cloud agents]
│   ├── Cloud agent FAQs (platform/faqs)                     ──▶ [MOVED -> Factories > Plans & support]
│   └── Unmanaged execution (platform/unmanaged-execution)   ──▶ [MOVED -> Factories > Infrastructure > Hosting]
├── Triggers & integrations
│   ├── Overview (platform/integrations)                     ──▶ [RETIRED -> /factories/connect-your-factory/]
│   ├── Scheduled agents
│   │   ├── Managing schedules (platform/triggers/scheduled-agents) ──▶ [MOVED -> Factories > Cloud agents > Scheduled agents]
│   │   └── Quickstart (platform/triggers/scheduled-agents-quickstart) ──▶ [MOVED -> Factories > Cloud agents > Scheduled agents]
│   └── Integrations
│       ├── Quickstart (platform/integrations/quickstart)    ──▶ [RETIRED -> /factories/integrations/slack/]
│       ├── Slack (platform/integrations/slack)              ──▶ [MERGED -> Factories > Integrations > Slack]
│       ├── Linear (platform/integrations/linear)            ──▶ [MERGED -> Factories > Integrations > Linear]
│       ├── Jira (platform/integrations/jira)                ──▶ [MERGED -> Factories > Integrations > Jira]
│       ├── GitHub (platform/integrations/github)            ──▶ [MERGED -> Factories > Integrations > Code forges > GitHub]
│       └── GitHub Actions
│           ├── Overview (platform/integrations/github-actions) ──▶ [MOVED -> Factories > Integrations > GitHub Actions]
│           └── Quickstart (platform/integrations/quickstart-github-actions) ──▶ [MOVED -> Factories > Integrations > GitHub Actions]
├── Orchestration
│   ├── Multi-agent orchestration (platform/orchestration)   ──▶ [MOVED -> Factories > Cloud agents > Multi-agent orchestration]
│   └── Running orchestrated agents (platform/orchestration/multi-agent-runs) ──▶ [MOVED -> Factories > Cloud agents > Multi-agent orchestration]
└── Teams and administration
    └── Teams and admin controls (platform/teams-and-admin-controls) ──▶ [MERGED -> Factories > Plans & support > Teams]
```

### After: Unified `Factories` tab (`id: 'factories'`)

Markers: `[MOVED]` = relocated from `platform/**`, `[MERGED]` = existing `factories/**` page enriched with unique details from `platform/**`, `[NEW SUBSECTION]` = new sidebar group for standalone cloud-agent concepts. Unmarked items remain unchanged.

```text
Factories (/factories/)
├── Overview
│   ├── Overview (factories)                                 [absorbs /platform/overview/ redirect]
│   ├── How factories work (factories/how-factories-work)
│   └── Quickstart (factories/quickstart)
├── Factory configuration
│   ├── Blueprints (collapsed)
│   │   ├── Overview (factories/blueprints)
│   │   ├── Defining blueprint stages (factories/blueprints/stages)
│   │   ├── Configuring blueprint transitions (factories/blueprints/routes)
│   │   └── Adding gates to a blueprint (factories/blueprints/gates)
│   ├── Workers (collapsed)
│   │   ├── Overview (factories/factory-agents)
│   │   ├── Configuration (factories/factory-agents/configuration)
│   │   └── Custom workers (factories/factory-agents/creating-custom-agents)
│   ├── Harnesses (collapsed)
│   │   ├── Overview (factories/harnesses)
│   │   ├── Warp Agent (factories/harnesses/warp-agent)
│   │   ├── Claude Code (factories/harnesses/claude-code)
│   │   ├── Codex (factories/harnesses/codex)
│   │   ├── Pi (factories/harnesses/pi)
│   │   └── Authentication (factories/harnesses/authentication)
│   ├── Skills (factories/factory-skills)
│   ├── Automations (collapsed)
│   │   ├── Overview (factories/automations)
│   │   └── Events and filters (factories/automation-triggers)
│   ├── Definition as code (collapsed)
│   │   ├── Overview (factories/factory-as-code)
│   │   └── Create from an existing definition (factories/link-existing-definition)
│   ├── Permissions (factories/permissions)
│   └── MCP servers (factories/mcp)
├── Infrastructure
│   ├── Overview (factories/infrastructure)
│   ├── Architecture (factories/architecture)                [MOVED from platform/architecture]
│   ├── Factory security (factories/security)
│   ├── Zero Data Retention (ZDR) (factories/zero-data-retention)
│   ├── Hosting (collapsed)
│   │   ├── Warp-hosted execution (factories/warp-hosting)
│   │   ├── Runners (factories/runners)
│   │   ├── Environments (collapsed)
│   │   │   ├── Overview (factories/environments)
│   │   │   ├── Configuring environments (factories/environments/configuring-environments)
│   │   │   └── Troubleshooting (factories/environments/troubleshooting-environments)
│   │   ├── Managed self-hosting (collapsed)
│   │   │   └── ... (existing 12 self-hosting pages unchanged)
│   │   ├── Unmanaged execution (factories/unmanaged-execution) [MOVED from platform/unmanaged-execution]
│   │   └── Security and networking (factories/self-hosting/security-and-networking)
│   └── Secrets (collapsed)
│       ├── Managing factory secrets (factories/secrets)
│       ├── AWS ECR credentials (factories/secrets/aws-ecr)
│       ├── Cloud providers (OIDC) (factories/secrets/cloud-providers)   [MOVED from platform/integrations/cloud-providers]
│       └── CLI & standalone secrets (factories/secrets/standalone-and-cli) [MOVED from platform/secrets]
├── Integrations
│   ├── Connect your factory (factories/connect-your-factory) [absorbs /platform/integrations/ redirect]
│   ├── Integration permissions (factories/integrations/permissions)
│   ├── Code forges (collapsed)
│   │   ├── GitHub (factories/integrations/github)           [MERGED with platform/integrations/github]
│   │   ├── GitLab (factories/integrations/gitlab)           [MERGED with platform/integrations/gitlab]
│   │   ├── Azure DevOps (factories/integrations/azure-devops) [MERGED with platform/integrations/azure-devops]
│   │   ├── Bitbucket (factories/code-forges/bitbucket)      [MOVED from platform/integrations/bitbucket]
│   │   └── Other code forges (factories/code-forges/other-code-forges) [MERGED self-managed GitLab PAT details]
│   ├── GitHub Actions (collapsed)                           [MOVED subgroup]
│   │   ├── Overview (factories/integrations/github-actions) [MOVED from platform/integrations/github-actions]
│   │   └── Quickstart (factories/integrations/quickstart-github-actions) [MOVED from platform/integrations/quickstart-github-actions]
│   ├── Slack (factories/integrations/slack)                 [MERGED with platform/integrations/slack + absorbs quickstart redirect]
│   ├── Microsoft Teams (factories/integrations/teams)
│   ├── Linear (factories/integrations/linear)               [MERGED with platform/integrations/linear]
│   └── Jira (factories/integrations/jira)                   [MERGED with platform/integrations/jira]
├── Measure & improve
│   ├── Overview (factories/measure-and-improve)
│   ├── Scorers (factories/measure-and-improve/scorers)
│   ├── Self-improvement (factories/measure-and-improve/self-improvement)
│   └── Benchmarks (factories/benchmarks)
├── Developer tools
│   ├── API & SDKs (collapsed)
│   │   └── ... (existing 6 items unchanged)
│   ├── Factory MCP (factories/factory-mcp)
│   └── Webhooks (collapsed)
│       ├── Overview (factories/webhooks)
│       └── Vercel (factories/webhooks/vercel)
├── Management & observability
│   ├── Reviewing items on Home (factories/factory-home)
│   ├── Metrics (factories/factory-dashboard)
│   ├── Session sharing (factories/session-sharing)          [MOVED from platform/viewing-cloud-agent-runs]
│   ├── Agent Management Panel (factories/managing-cloud-agents) [MOVED from platform/managing-cloud-agents]
│   ├── Artifacts (factories/artifacts)
│   └── Preview URLs (factories/preview-urls)
├── Cloud agents                                             [NEW SUBSECTION — standalone cloud-agent workflows]
│   ├── Overview (factories/cloud-agents)                    [MOVED from platform/index]
│   ├── Quickstart (factories/cloud-agents/quickstart)       [MOVED from platform/quickstart]
│   ├── Handoff (collapsed)
│   │   ├── Overview (factories/cloud-agents/handoff)        [MOVED from platform/handoff/index]
│   │   ├── Local to cloud (factories/cloud-agents/handoff/local-to-cloud) [MOVED]
│   │   ├── Cloud to cloud (factories/cloud-agents/handoff/cloud-to-cloud) [MOVED]
│   │   └── Snapshots (factories/cloud-agents/handoff/snapshots) [MOVED]
│   ├── Multi-agent orchestration (collapsed)
│   │   ├── Overview (factories/cloud-agents/orchestration)  [MOVED from platform/orchestration/index]
│   │   └── Running orchestrated agents (factories/cloud-agents/orchestration/multi-agent-runs) [MOVED]
│   ├── Scheduled agents (collapsed)
│   │   ├── Managing schedules (factories/cloud-agents/scheduled-agents) [MOVED from platform/triggers/scheduled-agents]
│   │   └── Quickstart (factories/cloud-agents/scheduled-agents/quickstart) [MOVED from platform/triggers/scheduled-agents-quickstart]
│   ├── Cloud agent accounts (factories/cloud-agents/accounts) [MOVED from platform/agents]
│   ├── Access and identity (factories/cloud-agents/access-and-identity) [MOVED from platform/access-and-identity]
│   └── Oz web app (factories/cloud-agents/oz-web-app)       [MOVED from platform/oz-web-app; label via VARS.WEB_APP]
├── Plans & support
│   ├── Teams (factories/teams-and-admin-controls)           [MERGED with platform/teams-and-admin-controls]
│   ├── Plans and billing [link -> /support-and-community/plans-and-billing/factory-billing/]
│   ├── Transitioning from Oz (factories/transitioning-from-oz) [MOVED from platform/transitioning-from-oz]
│   ├── Cloud agent FAQs (factories/faqs)                    [MOVED from platform/faqs]
│   └── Troubleshooting (factories/troubleshooting)
├── Guides
│   └── ... (existing Guides tree unchanged)
└── Factory use cases
    └── ... (existing Factory use cases tree unchanged)
```

---

## Concept Breakdown & Page-by-Page Mapping

### 1. Retire & Redirect (3 pages)

1. **`platform/overview.mdx` -> `/factories/`**
   * Already rewritten as a Factory-first bridge page (`Start with a factory`, plus short summaries of environments, hosts, CLI, API, secrets, and measurement that each link to `/factories/...`).
   * Preserve: ensure `factories/index.mdx` includes a brief pointer to `/factories/cloud-agents/` for standalone cloud-agent workflows and `/factories/architecture/` for stack and lifecycle diagrams.
2. **`platform/integrations/index.mdx` -> `/factories/connect-your-factory/`**
   * `factories/connect-your-factory.mdx` already owns the integration and work-intake overview.
   * Preserve: add a short "Standalone cloud-agent triggers" subsection in `factories/connect-your-factory.mdx` linking to [GitHub Actions](/factories/integrations/github-actions/), [Scheduled agents](/factories/cloud-agents/scheduled-agents/), [Oz CLI](/agents/cli/oz-cli/), and [Agent & run endpoints](/factories/api-and-sdk/).
3. **`platform/integrations/quickstart.mdx` -> `/factories/integrations/slack/`**
   * Covers only a 3-step standalone Slack setup (`oz integration create slack` + `@warp` mention).
   * Preserve: carry the `oz integration create slack --environment <ENV_ID> [--prompt ...]` CLI example into the standalone subsection of `factories/integrations/slack.mdx`.

### 2. Merge into Existing Factories Pages & Redirect (7 pages)

Each merge must stay concise and deduplicated (do not paste full legacy walkthroughs into already-long pages; carry over only the unique facts, procedures, and anchors listed below).

1. **`platform/teams-and-admin-controls.mdx` -> `factories/teams-and-admin-controls.mdx`**
   * Preserve `#finding-your-team-id` (exact anchor required by `cloud-providers.mdx` for AWS/GCP OIDC trust policies).
   * Preserve standalone team creation via the Oz web app Integrations page (`#creating-your-first-team`).
   * Preserve Admin Panel **Platform** controls: **Enabled GitHub Orgs** and **Agent artifact attachments** (`Disabled`, `Link only`, `Embed`).
   * Preserve Warp Agent plan admin eligibility (Build, Max, Business, Enterprise vs Free) in a separate standalone note — never blend Warp Agent plan names and Warp Factories plan names in one table (per `.agents/references/terminology.md`).
2. **`platform/integrations/jira.mdx` -> `factories/integrations/jira.mdx`**
   * Critical: `factories/integrations/jira.mdx` currently links to `platform/integrations/jira.mdx` in 5 places (`lines 19, 24, 89, 108, 128`).
   * Preserve:
     * Full Jira Marketplace app installation flow and Configure URL pattern (`#setup`).
     * Personal Jira account linking procedure (`#connecting-your-jira-account-to-warp`).
     * Complete 14-tool **Available Jira tools** MCP table (`#available-jira-tools`).
     * Concise note on standalone `warp-agent` label trigger and Oz web app `Edit Jira` defaults.
3. **`platform/integrations/slack.mdx` -> `factories/integrations/slack.mdx`**
   * Preserve: standalone `oz integration create slack --environment <ENV_ID> [--prompt ...]` CLI setup, standalone first-use account linking (`#identity-mapping-and-team-access`), and Slack app uninstallation steps (**Apps** > **Warp** > **About** > **Configuration** > **Remove App**) if not already present.
4. **`platform/integrations/linear.mdx` -> `factories/integrations/linear.mdx`**
   * Preserve: standalone `oz integration create linear --environment <ENV_ID>` CLI setup, standalone first-use account linking pointer to `/factories/cloud-agents/access-and-identity/#linking-your-linear-account`, and Linear revocation steps (**Settings** > **Features** > **Agents** > **Warp** > **Revoke access**).
5. **`platform/integrations/github.mdx` -> `factories/integrations/github.mdx`**
   * Preserve: concise "Standalone `@warp-agent` mentions" subsection covering Admin Panel **Enabled GitHub Orgs**, Oz web app GitHub integration row configuration, per-thread conversation grouping, and the 4 exact troubleshooting error strings (`"Your GitHub account is not connected to Warp"`, `"This repository is not enabled for a Warp team"`, `"Your Warp account is not a member of any team with access to this repository"`, and empty-PR check).
6. **`platform/integrations/azure-devops.mdx` -> `factories/integrations/azure-devops.mdx`**
   * `factories/code-forges/other-code-forges.mdx` already documents Azure DevOps Server PAT creation and `git clone` setup.
   * Preserve: concise "Standalone cloud-agent environments" note in `factories/integrations/azure-devops.mdx` with the `oz secret create --team AZURE_DEVOPS_TOKEN` + `oz environment create --setup-command` snippet, plus link to `other-code-forges.mdx` for Azure DevOps Server.
7. **`platform/integrations/gitlab.mdx` -> `factories/integrations/gitlab.mdx` + `factories/code-forges/other-code-forges.mdx`**
   * Preserve in `factories/code-forges/other-code-forges.mdx`: self-managed GitLab PAT scopes (`read_repository` / `write_repository`) and `git clone https://oauth2:$GITLAB_TOKEN@...` format (`#self-managed-gitlab-instances`, currently linked from `other-code-forges.mdx:22`).
   * Preserve in `factories/integrations/gitlab.mdx`: concise standalone cloud-agent environment note (verify the existing `OPEN QUESTION` comment at `platform/integrations/gitlab.mdx:11` regarding native GitLab.com OAuth in the Oz web app before publishing).

### 3. Slot into Existing Factories Sidebar Sections (11 pages)

| Source file | Target file | Factories sidebar section | Rationale |
| --- | --- | --- | --- |
| `platform/architecture.mdx` | `factories/architecture.mdx` | `Infrastructure` (after `Overview`) | Contains 7 canonical architecture and data-boundary diagrams (including `factories-work-item-flow.png`) already referenced by `factories/infrastructure.mdx` and `factories/security.mdx`. |
| `platform/unmanaged-execution.mdx` | `factories/unmanaged-execution.mdx` | `Infrastructure > Hosting` | Third execution-host model alongside Warp-hosted and Managed self-hosting. |
| `platform/secrets.mdx` | `factories/secrets/standalone-and-cli.mdx` | `Infrastructure > Secrets` | Keeps `factories/secrets.mdx` (1,568w) within word budget while co-locating `oz secret` CLI, `docker-registry` CLI, and personal/run-level secret scoping under `Secrets`. |
| `platform/integrations/cloud-providers.mdx` | `factories/secrets/cloud-providers.mdx` | `Infrastructure > Secrets` | OIDC workload identity federation for AWS/GCP/other cloud providers (includes `factory_uid` and `agent_type` claims); pairs directly with `AWS ECR credentials`. |
| `platform/integrations/bitbucket.mdx` | `factories/code-forges/bitbucket.mdx` | `Integrations > Code forges` | 1,322w covering Bitbucket Cloud API tokens and Bitbucket Data Center / Server HTTP access tokens; linked from `other-code-forges.mdx:22`. |
| `platform/integrations/github-actions.mdx` | `factories/integrations/github-actions.mdx` | `Integrations > GitHub Actions` | CI workflow integration (`oz-agent-action`); co-located in `Integrations` for discoverability next to `Code forges > GitHub`. |
| `platform/integrations/quickstart-github-actions.mdx` | `factories/integrations/quickstart-github-actions.mdx` | `Integrations > GitHub Actions` | Companion quickstart for `oz-agent-action`. |
| `platform/viewing-cloud-agent-runs.mdx` | `factories/session-sharing.mdx` | `Management & observability` | Live session inspection, steering, and Fork to local; already used by factory runs (linked from `factories/integrations/jira.mdx:85` and `factories/factory-dashboard.mdx`). |
| `platform/managing-cloud-agents.mdx` | `factories/managing-cloud-agents.mdx` | `Management & observability` | Agent Management Panel in Warp and cross-run observability (local, cloud, and orchestrated parent/child runs). |
| `platform/transitioning-from-oz.mdx` | `factories/transitioning-from-oz.mdx` | `Plans & support` | Already listed in `Factories > Plans & support` (`src/sidebar.ts:607`); moves source file into `factories/`. |
| `platform/faqs.mdx` | `factories/faqs.mdx` | `Plans & support` | Cross-cutting cloud-agent FAQ (models, self-hosting, billing, workflows); update internal links to new `/factories/...` paths. |

### 4. Dedicated `Cloud agents` Subsection under `Factories` (13 pages)

Standalone cloud-agent workflows that operate outside a configured factory move into a cohesive `Cloud agents` sidebar group positioned between `Management & observability` and `Plans & support`:

* `factories/cloud-agents/index.mdx` (from `platform/index.mdx`) — standalone cloud-agent entry point, with Factory-first callout and links to shared `Infrastructure`/`Integrations` pages.
* `factories/cloud-agents/quickstart.mdx` (from `platform/quickstart.mdx`) — `/cloud-agent` quickstart in Warp.
* `factories/cloud-agents/handoff/{index,local-to-cloud,cloud-to-cloud,snapshots}.mdx` (from `platform/handoff/*`) — 4-page Handoff & workspace snapshots group (cross-linked from `Management & observability` and `Infrastructure`).
* `factories/cloud-agents/orchestration/{index,multi-agent-runs}.mdx` (from `platform/orchestration/*`) — ad hoc parent/child multi-agent orchestration (`/orchestrate`, `/plan`, `POST /agent/runs` with `parent_run_id`).
* `factories/cloud-agents/scheduled-agents/{index,quickstart}.mdx` (from `platform/triggers/scheduled-agents*.mdx`) — standalone cron schedules via `oz schedule` and the Oz web app (distinct from Factory Automations schedules in `factories/automation-triggers.mdx#schedules`).
* `factories/cloud-agents/accounts.mdx` (from `platform/agents.mdx`) — standalone cloud agent accounts / service accounts (`/agent/identities`).
* `factories/cloud-agents/access-and-identity.mdx` (from `platform/access-and-identity.mdx`) — individual vs team access, account linking, and Team GitHub authorization.
* `factories/cloud-agents/oz-web-app.mdx` (from `platform/oz-web-app.mdx`) — legacy Oz web app (`oz.warp.dev`) reference.

---

## URL Strategy & Full Redirect Plan

### URL Policy

Move all retained pages to `/factories/...` URLs and add HTTP **308** permanent redirects in `vercel.json` for every retired or moved route, following the exact pattern validated by `scripts/validate-platform-reference-migration.mjs`:

1. Every moved or retired `/platform/<slug>` gets **both**:
   * HTML rule: `{ "source": "/platform/<slug>(/?)", "destination": "/factories/<new-slug>/", "statusCode": 308 }`
   * Markdown twin rule: `{ "source": "/platform/<slug>.md", "destination": "/factories/<new-slug>.md", "statusCode": 308 }`
2. **Never include `#fragment` in destinations** for moved pages so browsers preserve incoming hash fragments (e.g., `/platform/teams-and-admin-controls/#finding-your-team-id` -> `/factories/teams-and-admin-controls/#finding-your-team-id`).
3. **Preserve the `/platform/` vs `/platform/overview/` split**:
   * `/platform/` (cloud agents overview) -> `/factories/cloud-agents/`
   * `/platform/overview/` (platform overview) -> `/factories/`
   * This preserves the semantic alignment of all legacy redirects pointing to each without inverting them.
4. **Zero redirect chains**: Update all **92 existing redirects** in `vercel.json` whose `destination` currently contains `/platform` to point directly to the final `/factories/...` destination.
5. **Rule ordering**: Place explicit `/agent-platform/cloud-agents/<slug>` rules **above** any broad `/agent-platform/cloud-agents/:path*` wildcard fallback.

### Table A: New `vercel.json` Redirects for All 34 `/platform/...` Pages

Each row requires both the HTML `(/?)` rule and the `.md` twin rule (`statusCode: 308`).

| # | Old HTML source (`vercel.json`) | New HTML destination | Old `.md` source | New `.md` destination |
| --- | --- | --- | --- | --- |
| 1 | `/platform(/?)` | `/factories/cloud-agents/` | `/platform.md` | `/factories/cloud-agents.md` |
| 2 | `/platform/overview(/?)` | `/factories/` | `/platform/overview.md` | `/factories.md` |
| 3 | `/platform/transitioning-from-oz(/?)` | `/factories/transitioning-from-oz/` | `/platform/transitioning-from-oz.md` | `/factories/transitioning-from-oz.md` |
| 4 | `/platform/architecture(/?)` | `/factories/architecture/` | `/platform/architecture.md` | `/factories/architecture.md` |
| 5 | `/platform/quickstart(/?)` | `/factories/cloud-agents/quickstart/` | `/platform/quickstart.md` | `/factories/cloud-agents/quickstart.md` |
| 6 | `/platform/agents(/?)` | `/factories/cloud-agents/accounts/` | `/platform/agents.md` | `/factories/cloud-agents/accounts.md` |
| 7 | `/platform/secrets(/?)` | `/factories/secrets/standalone-and-cli/` | `/platform/secrets.md` | `/factories/secrets/standalone-and-cli.md` |
| 8 | `/platform/access-and-identity(/?)` | `/factories/cloud-agents/access-and-identity/` | `/platform/access-and-identity.md` | `/factories/cloud-agents/access-and-identity.md` |
| 9 | `/platform/faqs(/?)` | `/factories/faqs/` | `/platform/faqs.md` | `/factories/faqs.md` |
| 10 | `/platform/unmanaged-execution(/?)` | `/factories/unmanaged-execution/` | `/platform/unmanaged-execution.md` | `/factories/unmanaged-execution.md` |
| 11 | `/platform/viewing-cloud-agent-runs(/?)` | `/factories/session-sharing/` | `/platform/viewing-cloud-agent-runs.md` | `/factories/session-sharing.md` |
| 12 | `/platform/managing-cloud-agents(/?)` | `/factories/managing-cloud-agents/` | `/platform/managing-cloud-agents.md` | `/factories/managing-cloud-agents.md` |
| 13 | `/platform/oz-web-app(/?)` | `/factories/cloud-agents/oz-web-app/` | `/platform/oz-web-app.md` | `/factories/cloud-agents/oz-web-app.md` |
| 14 | `/platform/teams-and-admin-controls(/?)` | `/factories/teams-and-admin-controls/` | `/platform/teams-and-admin-controls.md` | `/factories/teams-and-admin-controls.md` |
| 15 | `/platform/handoff(/?)` | `/factories/cloud-agents/handoff/` | `/platform/handoff.md` | `/factories/cloud-agents/handoff.md` |
| 16 | `/platform/handoff/local-to-cloud(/?)` | `/factories/cloud-agents/handoff/local-to-cloud/` | `/platform/handoff/local-to-cloud.md` | `/factories/cloud-agents/handoff/local-to-cloud.md` |
| 17 | `/platform/handoff/cloud-to-cloud(/?)` | `/factories/cloud-agents/handoff/cloud-to-cloud/` | `/platform/handoff/cloud-to-cloud.md` | `/factories/cloud-agents/handoff/cloud-to-cloud.md` |
| 18 | `/platform/handoff/snapshots(/?)` | `/factories/cloud-agents/handoff/snapshots/` | `/platform/handoff/snapshots.md` | `/factories/cloud-agents/handoff/snapshots.md` |
| 19 | `/platform/orchestration(/?)` | `/factories/cloud-agents/orchestration/` | `/platform/orchestration.md` | `/factories/cloud-agents/orchestration.md` |
| 20 | `/platform/orchestration/multi-agent-runs(/?)` | `/factories/cloud-agents/orchestration/multi-agent-runs/` | `/platform/orchestration/multi-agent-runs.md` | `/factories/cloud-agents/orchestration/multi-agent-runs.md` |
| 21 | `/platform/triggers/scheduled-agents(/?)` | `/factories/cloud-agents/scheduled-agents/` | `/platform/triggers/scheduled-agents.md` | `/factories/cloud-agents/scheduled-agents.md` |
| 22 | `/platform/triggers/scheduled-agents-quickstart(/?)` | `/factories/cloud-agents/scheduled-agents/quickstart/` | `/platform/triggers/scheduled-agents-quickstart.md` | `/factories/cloud-agents/scheduled-agents/quickstart.md` |
| 23 | `/platform/integrations(/?)` | `/factories/connect-your-factory/` | `/platform/integrations.md` | `/factories/connect-your-factory.md` |
| 24 | `/platform/integrations/quickstart(/?)` | `/factories/integrations/slack/` | `/platform/integrations/quickstart.md` | `/factories/integrations/slack.md` |
| 25 | `/platform/integrations/slack(/?)` | `/factories/integrations/slack/` | `/platform/integrations/slack.md` | `/factories/integrations/slack.md` |
| 26 | `/platform/integrations/linear(/?)` | `/factories/integrations/linear/` | `/platform/integrations/linear.md` | `/factories/integrations/linear.md` |
| 27 | `/platform/integrations/jira(/?)` | `/factories/integrations/jira/` | `/platform/integrations/jira.md` | `/factories/integrations/jira.md` |
| 28 | `/platform/integrations/github(/?)` | `/factories/integrations/github/` | `/platform/integrations/github.md` | `/factories/integrations/github.md` |
| 29 | `/platform/integrations/github-actions(/?)` | `/factories/integrations/github-actions/` | `/platform/integrations/github-actions.md` | `/factories/integrations/github-actions.md` |
| 30 | `/platform/integrations/quickstart-github-actions(/?)` | `/factories/integrations/quickstart-github-actions/` | `/platform/integrations/quickstart-github-actions.md` | `/factories/integrations/quickstart-github-actions.md` |
| 31 | `/platform/integrations/azure-devops(/?)` | `/factories/integrations/azure-devops/` | `/platform/integrations/azure-devops.md` | `/factories/integrations/azure-devops.md` |
| 32 | `/platform/integrations/bitbucket(/?)` | `/factories/code-forges/bitbucket/` | `/platform/integrations/bitbucket.md` | `/factories/code-forges/bitbucket.md` |
| 33 | `/platform/integrations/gitlab(/?)` | `/factories/integrations/gitlab/` | `/platform/integrations/gitlab.md` | `/factories/integrations/gitlab.md` |
| 34 | `/platform/integrations/cloud-providers(/?)` | `/factories/secrets/cloud-providers/` | `/platform/integrations/cloud-providers.md` | `/factories/secrets/cloud-providers.md` |

*(Also verify whether `/platform/index.md` needs a redirect to `/factories/cloud-agents.md` per `scripts/validate-markdown-twins.mjs`.)*

### Table B: Updates to All 92 Existing Legacy Redirects in `vercel.json` (Eliminating Redirect Chains)

Every existing rule in `vercel.json` whose `destination` currently targets `/platform/...` must be updated in place:

| Current `vercel.json` destination | Count | Existing `source` patterns to update in place | New `destination` |
| --- | --- | --- | --- |
| `/platform/` | 8 | `/oz(/?)`, `/agent-platform/ambient-agents(/?)`, `/agent-platform/ambient-agents/ambient-agents-overview(/?)`, `/agent-platform/agent-platform/ambient-agents/ambient-agents-overview(/?)`, `/agent-platform/cloud-agents(/?)`, `/agent-platform/cloud-agents/cloud-agents-overview(/?)`, `/agent-platform/cloud-agents/overview(/?)`, `/ambient-agents/ambient-agents-overview(/?)`, `/ambient-agents/mcp-servers-for-agents(/?)` *(note: 9 rules total; consider retargeting `/ambient-agents/mcp-servers-for-agents(/?)` to `/factories/mcp/`)* | `/factories/cloud-agents/` (and `/factories/mcp/` for `mcp-servers-for-agents`) |
| `/platform/overview/` | 7 | `/agent-platform/platform(/?)`, `/agent-platform/warp-platform(/?)`, `/agent-platform/platform/warp-platform(/?)`, `/agent-platform/cloud-agents/platform(/?)`, `/agent-platform/cloud-agents/cloud-agents-platform(/?)`, `/agent-platform/cloud-agents/warp-platform(/?)`, `/agent-platform/agent-platform/cloud-agents/cloud-agents-platform(/?)`, `/agent-platform/agent-platform/cloud-agents/warp-platform(/?)` *(8 rules total)* | `/factories/` |
| `/platform/access-and-identity/` & `.md` | 10 | `/platform/team-access-billing-and-identity(/?)`, `.md`, `/platform/team-access-billing-and-identity-permissions(/?)`, `.md`, `/agent-platform/integrations/integrations-overview/team-access-billing-and-identity-permissions(/?)`, `.md`, `/agent-platform/platform/team-access-billing-and-identity-permissions(/?)`, `.md`, `/agent-platform/cloud-agents-and-orchestration/team-access-billing-and-identity(/?)`, `.md` | `/factories/cloud-agents/access-and-identity/` & `.md` |
| `/platform/integrations/` & `.md` | 16 | `/platform/triggers(/?)`, `.md`, `/agent-platform/integrations(/?)`, `/agent-platform/integrations-overview(/?)`, `/agent-platform/integrations/integrations-overview(/?)`, `/agent-platform/agent-platform/integrations/integrations-overview(/?)`, `/agent-platform/platform/integrations/integrations-overview(/?)`, `/integrations/integrations-overview(/?)`, `/integrations/integrations-and-plugins(/?)`, `/integrations/github-actions/demo-issue-triage-bot(/?)`, `/platform/cli/integrations-and-environments(/?)` + its 5 `#hash` legacy rules | `/factories/connect-your-factory/` & `.md` |
| `/platform/integrations/slack/` | 11 | `/agent-platform/integrations/slack(/?)`, `/integrations/slack(/?)` + its 7 `#hash` legacy rules, `/university/warp-runtime/building-a-slackbot(/?)`, `/guides/build-an-app-in-warp/building-a-slackbot(/?)` | `/factories/integrations/slack/` |
| `/platform/integrations/linear/` | 5 | `/agent-platform/integrations/linear(/?)`, `/integrations/linear(/?)` + its 3 `#hash` legacy rules | `/factories/integrations/linear/` |
| `/platform/integrations/github-actions/` | 10 | `/agent-platform/integrations/github-actions(/?)`, `/agent-platform/agent-platform/integrations/github-actions/readme(/?)`, `/agent-platform/cloud-agents/integrations/github-actions/quickstart-github-actions(/?)`, `/integrations/github-actions(/?)` + its 6 `#hash` legacy rules | `/factories/integrations/github-actions/` |
| `/platform/integrations/quickstart-github-actions/` | 2 | `/agent-platform/integrations/github-actions/demo-issue-triage-bot(/?)`, `/agent-platform/cloud-agents/integrations/demo-issue-triage-bot(/?)` | `/factories/integrations/quickstart-github-actions/` |
| `/platform/managing-cloud-agents/` | 7 | `/agent-platform/using-agents/managing-agents(/?)`, `/agent-platform/agents/using-agents/managing-agents(/?)`, `/agent-platform/agent-platform/using-agents/managing-agents(/?)`, `/agent-platform/agent-platform/using-agents/managing-agents#in-app-agent-notifications`, `/agent-platform/ambient-agents/managing-ambient-agents(/?)`, `/agents/using-agents/managing-agents(/?)`, `/ambient-agents/managing-ambient-agents(/?)` | `/factories/managing-cloud-agents/` |
| `/platform/viewing-cloud-agent-runs/` | 4 | `/agent-platform/agent-mode/ambient-agents-session-sharing(/?)`, `/agent-platform/cloud-agents/cloud-agents-session-sharing(/?)`, `/agent-platform/knowledge-and-collaboration/session-sharing/ambient-agents-session-sharing(/?)`, `/agent-platform/local-agents/ambient-agents-session-sharing(/?)` | `/factories/session-sharing/` |
| `/platform/secrets/` | 3 | `/agent-platform/ambient-agents/agent-secrets(/?)`, `/agent-platform/cloud-agents/cloud-agent-secrets(/?)`, `/ambient-agents/agent-secrets(/?)` | `/factories/secrets/standalone-and-cli/` |
| `/platform/faqs/` | 1 | `/agent-platform/cloud-agents/cloud-agents-faqs(/?)` | `/factories/faqs/` |
| `/platform/triggers/scheduled-agents/` | 1 | `/agent-platform/ambient-agents/managing-ambient-agents/scheduled-agents(/?)` | `/factories/cloud-agents/scheduled-agents/` |
| `/platform/unmanaged-execution/` | 2 | `/agent-platform/cloud-agents/self-hosting/unmanaged(/?)`, `/platform/self-hosting/unmanaged(/?)` | `/factories/unmanaged-execution/` |
| `/platform/transitioning-from-oz/` | 1 | `/platform/documentation-map(/?)` | `/factories/transitioning-from-oz/` |
| `/platform/:path*/` (wildcard) | 2 | `/agent-platform/cloud-agents/:path*/`, `/agent-platform/cloud-agents/:path*` | Add explicit `/agent-platform/cloud-agents/<old-slug>` 308 rules **above** these wildcards for any page whose slug changed (e.g., `agents`, `viewing-cloud-agent-runs`, `integrations/*`, `triggers/*`), and update the wildcard fallback destination to `/factories/cloud-agents/:path*/`. |

*(Total: 92 rules verified programmatically against `vercel.json`.)*

---

## Downstream & Site-Wide Reference Updates

### 1. Configuration, Runtime, and Data Files

* **`src/sidebar.ts`**: Remove the `id: 'platform'` topic (`lines 653-786`); add moved pages and the `Cloud agents` subsection to `id: 'factories'`.
* **`astro.config.mjs`**:
  * Update `starlightLlmsTxt.description` (`line 238`) so the top-level product summary reflects Warp Factories and standalone cloud agents under Factories.
  * Remove the `{ label: 'Automation Platform', paths: ['platform/**'] }` custom set (`line 253`) and update `{ label: 'Factories', ... }` (`line 251`) to note it includes standalone cloud-agent workflows, handoff, orchestration, and scheduled agents.
  * Fix stale comment at `line 122` (`platform/self-hosting/monitoring.mdx` -> `factories/self-hosting/monitoring.mdx`).
* **`src/lib/social-image.js`** (`line 12`) & **`src/integrations/og-images.test.js`** (`lines 59, 71, 82, 151`): Remove `'platform'` -> `'Automation Platform'` from `sections` (or map to `'Factories'` if any `/platform` preview route remains) and update unit tests.
* **`src/data/billing-migration.json`** (`line 361`): Rename key `"platform/access-and-identity"` -> `"factories/cloud-agents/access-and-identity"` and update `<BillingNavigation page="factories/cloud-agents/access-and-identity" />` in `factories/cloud-agents/access-and-identity.mdx`.
* **`src/content/docs/index.mdx`** (`lines 25-31, 47`): Update root Warp overview links from `/platform/`, `/platform/overview/`, and `/platform/quickstart/` to `/factories/`, `/factories/cloud-agents/`, and `/factories/cloud-agents/quickstart/`.

### 2. Internal Cross-Links Across `src/content/docs/**`

Programmatic audit found **152 content files** containing `/platform` links:

| Docs area | Link occurrences | Notes |
| --- | --- | --- |
| `platform/` (moving to `factories/`) | 312 | Rewritten as each page moves/merges |
| `factories/` | 126 | Includes `api-and-sdk/troubleshooting/errors/*`, `integrations/*`, `harnesses/*`, `self-hosting/*` |
| `agents/` | 112 | Includes `agents/cli/oz-cli/*`, `agents/capabilities/*`, `agents/local-agents/*` |
| `guides/` | 56 | Includes `how-to-run-unattended-agents.mdx`, `how-to-run-multiple-ai-coding-agents.mdx` |
| `enterprise/` | 14 | Security, BYOLLM, Admin Panel, Workspaces |
| `terminal/`, `knowledge-and-collaboration/`, `getting-started/`, `support-and-community/`, `code/`, `index.mdx` | 17 | Scattered links |
| `changelog/` | 3 | Historical release notes — update or leave to 308 redirect (prefer updating links that point to live docs so link-checker stays green with zero redirect warnings) |

*(Note: 3 external URLs in `factories/integrations/{jira,teams}.mdx` contain `/platform/` as part of Atlassian/Microsoft URLs and must NOT be touched.)*

### 3. Maintainer Docs & Repo References

* **`AGENTS.md`**: Update example file paths (`lines 621, 664, 699`) and the directory overview (`line 1279`: remove `platform/`).
* **`.agents/references/terminology.md`** (`line 186`) & **`.agents/references/factories-accuracy.md`**: Update `/platform/teams-and-admin-controls/` and other `/platform/` links. Keep `VARS.WARP_AUTOMATION_PLATFORM` (`src/data/vars.ts`) intact unless Decision D6 approves a terminology change.

### 4. CI Validation Scripts & Fixtures

Update scripts that currently assert `/platform/...` exists on disk or in `llms-txt`:

* `scripts/validate-sidebar.mjs`
* `scripts/validate-platform-reference-migration.mjs` and `scripts/fixtures/platform-reference-migration.json`
* `scripts/validate-billing-navigation.mjs`
* `scripts/validate-billing-legacy-routes.mjs`
* `scripts/validate-article-retirements.mjs` and `scripts/fixtures/article-retirements.json`
* `scripts/routing-journeys.mjs`
* `scripts/seo-audit.mjs`

---

## Decisions & Open Questions for Sign-Off

| ID | Decision | Options | Trade-offs | Recommendation |
| --- | --- | --- | --- | --- |
| **D1** | **Tab retirement timing** | **A.** Retire the top-level `Automation Platform` tab in this migration.<br>**B.** Keep a temporary `Automation Platform` bridge tab pointing into `Factories`. | **A** eliminates duplicate navigation immediately and prevents tab-switching confusion (Starlight jumps tabs whenever a link lands in `Factories`). **B** prolongs split IA and requires a second cleanup pass. | **Option A** — retire the tab as the final stream of this migration. |
| **D2** | **URL namespace** | **A.** Move URLs to `/factories/...` with `308` redirects (HTML + `.md`).<br>**B.** Keep `/platform/...` URLs under the `Factories` sidebar tab. | **A** matches the existing `platform-reference-migration` precedent, fixes OG image section labels (`social-image.js`), and consolidates `llms-txt` custom sets. **B** avoids redirects now but leaves permanently fragmented URLs and stale OG labels. | **Option A** — move URLs to `/factories/...` with `308` redirects and zero chains. |
| **D3** | **Standalone subsection name** | **A.** `Cloud agents`<br>**B.** `Standalone cloud agents`<br>**C.** `Automation Platform` | **A** is short, matches existing terminology (`Cloud agents`), and avoids cluttering the sidebar. **B** is more explicit about non-factory scope. **C** keeps the legacy product name alive in the Factories sidebar. | **Option A** (`Cloud agents`), with `Standalone cloud agents` as a clean runner-up if stronger contrast is desired. |
| **D4** | **Overlapping integrations (`Slack`, `Linear`, `Jira`, `GitHub`)** | **A.** Merge unique standalone details into `factories/integrations/*` and retire `platform/integrations/*`.<br>**B.** Keep a separate `Standalone integrations` subgroup under `Cloud agents`. | **A** gives one canonical page per tool and resolves existing cross-links from `factories/integrations/jira.mdx` -> `platform/integrations/jira.mdx`. **B** keeps factory pages slightly shorter (~150-300w) at the cost of two Slack/Linear/Jira/GitHub pages in the same tab. | **Option A** — merge concisely (preserve unique CLI/account-linking/Jira-tools details) so each tool has one home. |
| **D5** | **Placement of `Handoff` and `Cloud providers (OIDC)`** | **Handoff**: **A.** Under `Cloud agents` vs **B.** Under `Management & observability`.<br>**Cloud providers**: **A.** Under `Infrastructure > Secrets` vs **B.** Under `Integrations`. | Putting `Handoff` under `Cloud agents` keeps `Management & observability` focused on monitoring surfaces; putting `Cloud providers (OIDC)` under `Infrastructure > Secrets` pairs it with `AWS ECR credentials`. | **Option A** for both (`Handoff` under `Cloud agents`; `Cloud providers (OIDC)` under `Infrastructure > Secrets`). |
| **D6** | **`{VARS.WARP_AUTOMATION_PLATFORM}` terminology** | **A.** Keep `VARS.WARP_AUTOMATION_PLATFORM` (`"Automation Platform"`) in prose during this IA migration.<br>**B.** Retire the term `"Automation Platform"` across prose in the same project. | Per `.agents/rules/warp-positioning.md`, positioning/naming changes require explicit approval and affect `style_lint.py` and 100+ pages. Decoupling IA migration from brand-term retirement keeps risk low. | **Option A** — keep `VARS.WARP_AUTOMATION_PLATFORM` unchanged in this migration; handle any brand-term retirement separately. |

---

## Assumptions

* **Assumption 1**: No new `platform/` pages are added between this audit (2026-12-15) and implementation cutover. Implementers will re-run `ls` / `glob` on `src/content/docs/platform/` before Stream 6 deletes the directory.
* **Assumption 2**: Static assets under `src/assets/agent-platform/` remain in place and are referenced via updated relative paths (`../../../assets/agent-platform/...` or `../../../../assets/agent-platform/...`) rather than renamed, minimizing diff churn and avoiding broken image references.
* **Assumption 3**: `agents/cli/oz-cli/*` stays under the **Agents** tab and is not moved into **Factories** as part of this project.
* **Assumption 4**: The `OPEN QUESTION` comment in `platform/integrations/gitlab.mdx:11` (whether native OAuth GitLab.com environment setup exists in the Oz web app) will be verified by the Stream 3 implementer before merging into `factories/integrations/gitlab.mdx`.

---

## Out of Scope

* Changing or deprecating `oz` CLI commands, `oz.warp.dev` web app behavior, or `Warp Platform API` endpoints.
* Moving `src/content/docs/agents/cli/oz-cli/**` out of the **Agents** tab.
* Retiring or renaming `VARS.WARP_AUTOMATION_PLATFORM` in `src/data/vars.ts` (tracked separately under Decision D6).
* Adding or altering compliance or security claims (all edits must obey `.agents/references/compliance-claims-policy.md`).

---

## Parallel Implementation Work Streams

Streams 1–5 have **disjoint file ownership** and can execute in parallel once Hong Yi Chen signs off on D1–D6. Stream 6 runs last after Streams 1–5 merge (or on a combined integration branch) to perform the atomic tab retirement, redirect cutover, and site-wide link sweep.

| Stream | Scope | Owned files (write set) | Depends on |
| --- | --- | --- | --- |
| **Stream 1: Infrastructure, Secrets, & Observability moves** | Move `architecture`, `unmanaged-execution`, `secrets`, `cloud-providers`, `viewing-cloud-agent-runs`, `managing-cloud-agents` into `factories/`; update relative image paths and internal links within moved files. | `src/content/docs/factories/architecture.mdx`, `factories/unmanaged-execution.mdx`, `factories/secrets/standalone-and-cli.mdx`, `factories/secrets/cloud-providers.mdx`, `factories/session-sharing.mdx`, `factories/managing-cloud-agents.mdx` | Spec approval |
| **Stream 2: `Cloud agents` subsection** | Create `factories/cloud-agents/**` (13 pages: overview, quickstart, handoff×4, orchestration×2, scheduled-agents×2, accounts, access-and-identity, oz-web-app); update relative asset paths and `<BillingNavigation page="factories/cloud-agents/access-and-identity" />`. | `src/content/docs/factories/cloud-agents/**` | Spec approval |
| **Stream 3: Integrations & Code forges merges/moves** | Merge unique standalone details into `factories/integrations/{slack,linear,jira,github,azure-devops,gitlab}.mdx` and `factories/code-forges/other-code-forges.mdx`; add `factories/code-forges/bitbucket.mdx` and `factories/integrations/{github-actions,quickstart-github-actions}.mdx`; add standalone trigger pointer to `factories/connect-your-factory.mdx`. | `src/content/docs/factories/integrations/**`, `src/content/docs/factories/code-forges/**`, `src/content/docs/factories/connect-your-factory.mdx` | Spec approval |
| **Stream 4: Plans & support merges/moves** | Merge unique details (`#finding-your-team-id`, standalone team creation, Admin Panel Platform controls) into `factories/teams-and-admin-controls.mdx`; move `transitioning-from-oz.mdx` and `faqs.mdx` into `factories/`. | `src/content/docs/factories/teams-and-admin-controls.mdx`, `factories/transitioning-from-oz.mdx`, `factories/faqs.mdx` | Spec approval |
| **Stream 5: Cross-link updates outside `platform/` and `factories/`** | Update `/platform/...` links across `agents/`, `guides/`, `enterprise/`, `terminal/`, `knowledge-and-collaboration/`, `getting-started/`, `support-and-community/`, `code/`, `changelog/`, and `index.mdx`. | `src/content/docs/{agents,guides,enterprise,terminal,knowledge-and-collaboration,getting-started,support-and-community,code,changelog}/**`, `src/content/docs/index.mdx` | Spec approval |
| **Stream 6: Atomic cutover — Tab retirement, Redirects, Config, & CI** | Delete `src/content/docs/platform/**`; update `src/sidebar.ts` (remove `id: 'platform'`, wire all new/moved slugs into `id: 'factories'`); update `vercel.json` (34 HTML + 34 `.md` redirects + 92 legacy destination updates + wildcard ordering); update `astro.config.mjs`, `src/lib/social-image.js`, `src/integrations/og-images.test.js`, `src/data/billing-migration.json`, remaining `/platform/` links in `src/content/docs/factories/**`, `AGENTS.md`, `.agents/references/*`, and CI validation scripts/fixtures. | `src/content/docs/platform/**` (delete), `src/sidebar.ts`, `vercel.json`, `astro.config.mjs`, `src/lib/social-image.js`, `src/integrations/og-images.test.js`, `src/data/billing-migration.json`, `AGENTS.md`, `.agents/references/*`, `scripts/**` | Streams 1–5 |

---

## Validation Criteria

All checks below must pass on the final cutover PR before merge:

1. **Zero remaining files under `src/content/docs/platform/`**:
   * Command: `find src/content/docs/platform -type f 2>/dev/null | wc -l` -> `0`.
2. **Production build & TypeScript check pass**:
   * Command: `npm run build && npm run typecheck` -> exit `0`.
3. **Sidebar, redirects, markdown twins, OG images, LLMs.txt, and billing validators pass**:
   * Commands:
     * `npm run test:sidebar`
     * `npm run test:redirect-slashes`
     * `npm run test:llms-txt`
     * `npm run test:markdown-twins`
     * `npm run test:og-images`
     * `npm run test:billing-navigation`
     * `npm run test:billing-legacy-routes`
     * `npm run test:platform-reference-migration` (updated fixture covering all 34 retired/moved routes)
4. **Zero redirect chains in `vercel.json`**:
   * Command: programmatic check verifying `len([r for r in redirects if '/platform' in r['destination']]) == 0` and no redirect `destination` matches another redirect's `source`.
5. **Zero broken internal links or anchors**:
   * Command: `python3 .agents/skills/check_for_broken_links/check_links.py` -> exit `0`, and `grep` confirms zero stale `/platform/` links remain in `src/content/docs/` (excluding external Atlassian/Microsoft URLs).
6. **Style and compliance checks pass**:
   * Command: `python3 .agents/skills/style_lint/style_lint.py` on all changed/moved MDX files -> exit `0`; zero HIPAA or unapproved compliance claims.
7. **Visual UI proof (`computer_use`)**:
   * Capture a **video recording** (via `computer_use` with `video_policy: "require"`) of the built docs site (`npm run preview`) showing: (a) the top navigation bar with **Automation Platform** removed, (b) expanding the updated **Factories** sidebar sections (`Infrastructure`, `Integrations`, `Management & observability`, `Cloud agents`, `Plans & support`), and (c) navigating to moved pages (e.g., `/factories/architecture/`, `/factories/cloud-agents/`, `/factories/session-sharing/`) confirming active tab state, rendered diagrams, and zero console/image errors.
