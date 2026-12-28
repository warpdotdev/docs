# AEO crosslink audit run log

New entries are prepended by each scheduled agent run. Most recent entry first.

This log tracks every run of the `aeo_crosslink_audit` skill — both runs that opened a PR and runs that wrote a no-change report — so the team can answer questions like "how many crosslink PRs have we opened in the last month?" without replaying individual Oz runs.

**Format**: see the `## Run log format` section in `.agents/skills/aeo_crosslink_audit/SKILL.md`.

---

## 2026-12-28 — PR opened

- **Run**: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a2bd2a-5fa8-7ca1-9243-c8ee30c83e07
- **Source signals**: Peec available (native MCP, resolved Warp project; bounded 2026-11-28–2026-12-28 prompts, queries, actions, and URL citations), GSC unavailable (GSC_SERVICE_ACCOUNT_CREDENTIALS_JSON missing); Peec and existing-docs fallback completed
- **PR**: https://github.com/warpdotdev/docs/pull/1304
- **Links proposed / added**: 5 proposed, 5 added
- **Pages touched**: src/content/docs/factories/integrations/gitlab.mdx, src/content/docs/factories/integrations/github.mdx, src/content/docs/factories/integrations/linear.mdx, src/content/docs/factories/guides/structuring-your-factory.mdx, src/content/docs/factories/blueprints.mdx
- **Themes**: GitLab/GitHub integration → Reviewing pull requests with your factory; Linear integration → Triaging issues with your factory; Factory boundaries and Blueprints → Hosting your own Factory Components
- **No-change reason**: N/A

## 2026-12-21 — PR opened

- **Run**: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a2991d-db89-7e07-81ff-ce00d5cc1790
- **Source signals**: Peec available (native MCP, resolved Warp project; bounded 2026-11-21–2026-12-21 prompts, queries, actions, and URL citations), GSC unavailable (GSC_SERVICE_ACCOUNT_CREDENTIALS_JSON missing); Peec and existing-docs fallback completed
- **PR**: https://github.com/warpdotdev/docs/pull/1274
- **Links proposed / added**: 4 proposed, 4 added
- **Pages touched**: src/content/docs/factories/webhooks.mdx, src/content/docs/factories/api-and-sdk/demo-sentry-monitoring-with-sdk.mdx, src/content/docs/factories/security.mdx, src/content/docs/factories/factory-agents/configuration.mdx
- **Themes**: Sentry webhook and SDK intake → Resolving production incidents with your factory; Factory security and worker configuration → Configuring agent hooks
- **No-change reason**: N/A

## 2026-12-14 — PR opened

- **Run**: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a27511-57d0-753b-8165-ca274cfbc9fd
- **Source signals**: Peec available (native MCP, resolved Warp project; bounded 2026-11-14–2026-12-14 prompts, queries, actions, and URL citations), GSC unavailable (GSC_SERVICE_ACCOUNT_CREDENTIALS_JSON missing); Peec and existing-docs fallback completed
- **PR**: https://github.com/warpdotdev/docs/pull/1223
- **Links proposed / added**: 5 proposed, 5 added
- **Pages touched**: src/content/docs/agents/capabilities/computer-use/browser-use.mdx, src/content/docs/agents/capabilities/computer-use/testing-and-recordings.mdx, src/content/docs/factories/harnesses/index.mdx, src/content/docs/factories/runners.mdx, src/content/docs/factories/factory-home.mdx
- **Themes**: Computer Use browser/recording retrieval → preview URLs and Finding and sharing artifacts; agent harnesses → factory dashboard; self-hosted runner registry auth → private container registry; Factory Home Waiting on you → blueprint gates
- **No-change reason**: N/A

## 2026-12-07 — PR opened

- **Run**: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a25104-d416-7646-bdf9-7a8c714d946c
- **Source signals**: Peec available (native MCP, resolved Warp project; bounded 2026-11-07–2026-12-07 prompts, queries, actions, and URL citations), GSC unavailable (GSC_SERVICE_ACCOUNT_CREDENTIALS_JSON missing); Peec and existing-docs fallback completed
- **PR**: https://github.com/warpdotdev/docs/pull/1174
- **Links proposed / added**: 5 proposed, 5 added
- **Pages touched**: src/content/docs/factories/benchmarks.mdx, src/content/docs/factories/use-cases/end-to-end-sdlc-automation.mdx, src/content/docs/factories/factory-skills.mdx, src/content/docs/platform/handoff/snapshots.mdx, src/content/docs/agents/local-agents/agent-context/index.mdx
- **Themes**: factory benchmarks, SDLC merge-risk, and factory skills → Configuring Scorers; workspace snapshots → cloud conversation storage setup; Agent context overview → Agent Memory (research preview)
- **No-change reason**: N/A

## 2026-11-30 — PR opened

- **Run**: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a22cf8-51f8-7b3e-8b67-26c7b04e09f0
- **Source signals**: Peec available (native MCP, resolved Warp project; bounded 2026-10-31–2026-11-30 prompts, queries, actions, and URL citations), GSC unavailable (GSC_SERVICE_ACCOUNT_CREDENTIALS_JSON missing); Peec and existing-docs fallback completed
- **PR**: https://github.com/warpdotdev/docs/pull/1100
- **Links proposed / added**: 5 proposed, 5 added
- **Pages touched**: src/content/docs/factories/use-cases/computer-use-verification.mdx, src/content/docs/factories/guides/web-application-factory.mdx, src/content/docs/factories/factory-dashboard.mdx, src/content/docs/platform/handoff/index.mdx, src/content/docs/factories/self-hosting/managed-direct.mdx
- **Themes**: factory UI verification, web app factory, and factory dashboard → preview URLs; Handoff hub and Direct backend → workspace snapshots
- **No-change reason**: N/A

## 2026-11-23 — No change

- **Run**: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a208eb-ce3f-723c-b092-70f6b2b0ea99
- **Source signals**: Peec available (native MCP, resolved Warp project; bounded 2026-10-24–2026-11-22 queries and recommendations; docs-domain source URL query returned no rows), GSC unavailable (dedicated credentials missing); Peec and existing-docs fallback completed
- **PR**: N/A (no content PR; no open cross-link PR to extend)
- **Links proposed / added**: 0 proposed, 0 added; 5 candidate journeys already served by 8 direct links across 15 inspected pages
- **Pages touched**: N/A (no public content changes)
- **Themes**: Factory skills, configured-worker dispatch, unattended triggers, evaluation, and self-improvement already connect to specific next steps
- **No-change reason**: Below the 2-link threshold; existing routes, fragments, redirects, and navigation checked on current main; internal-link check passed (5297 links, 428 files), changed-file style and diff checks passed; Slack intentionally silent

## 2026-11-17 — No change

- **Run**: https://staging.warp.dev/conversation/f093cc65-3786-4e80-8814-e1b5bb28e313
- **Source signals**: Peec available (native MCP, existing Warp project; bounded 2026-10-18–2026-11-16 queries, recommendations, and source URLs), GSC unavailable (GSC_SERVICE_ACCOUNT_CREDENTIALS_JSON missing); Peec and existing-docs fallback completed
- **PR**: N/A (no content PR; no open cross-link PR to extend)
- **Links proposed / added**: 0 proposed, 0 added; 5 candidate journeys already served by 6 direct links across 13 inspected pages
- **Pages touched**: N/A (no public content changes)
- **Themes**: Factory versus ad hoc orchestration, configured-agent dispatch, unattended triggers, skills, and evaluation already connect to specific next steps
- **No-change reason**: Below the 2-link threshold; internal-link validation failed on 2 pre-existing links in factories/factory-agents/creating-custom-agents.mdx (lines 69 and 72); style/diff checks passed; Trunk unavailable; repair stale routes separately and restore read-only GSC access

## 2026-11-16 — No change

- **Run**: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a1e4df-48b8-777c-897f-4a83d0ca21c6
- **Source signals**: Peec unavailable (DOCS_FACTORY_PEEC_PAT missing), GSC unavailable (GSC_SERVICE_ACCOUNT_CREDENTIALS_JSON missing); 2026-10-17–2026-11-15 signals unverified; docs-only fallback completed
- **PR**: N/A (no content PR)
- **Links proposed / added**: 0 proposed, 0 added; 5 candidate journeys already linked through 15 checked links across 12 inspected pages
- **Pages touched**: N/A
- **Themes**: Factory skill references, configured-agent dispatch, unattended triggers, orchestration, and factory tuning already link to specific next steps
- **No-change reason**: No new qualifying links; below the 3-link docs-only threshold; restore both source credentials and verify read-only factory-runtime access

## 2026-11-09 — No change

- **Run**: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a1c0d2-c434-7b3b-ad27-0a812417e5ee
- **Source signals**: Peec unavailable (DOCS_FACTORY_PEEC_PAT missing), GSC unavailable (GSC_SERVICE_ACCOUNT_CREDENTIALS_JSON missing); 2026-10-10–2026-11-08 signals unverified; docs-only fallback completed
- **PR**: N/A (no content PR)
- **Links proposed / added**: 0 proposed, 0 added; 5 candidate journeys already linked through 12 checked links across 12 inspected pages
- **Pages touched**: N/A
- **Themes**: Factory skills, configured-agent dispatch, unattended work, and orchestration already connect; factory schedule definitions now have a specific linked reference
- **No-change reason**: No new qualifying links; below the 3-link docs-only threshold; restore both source credentials and verify read-only factory-runtime access

## 2026-11-02 — No change

- **Run**: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a19cc6-40de-72d2-b1b6-4719ae917f8c
- **Source signals**: Peec unavailable (DOCS_FACTORY_PEEC_PAT missing), GSC unavailable (GSC_SERVICE_ACCOUNT_CREDENTIALS_JSON missing); 2026-10-03–2026-11-01 signals unverified; docs-only fallback completed
- **PR**: N/A (no content PR)
- **Links proposed / added**: 0 proposed, 0 added; 5 candidate journeys already linked across 9 inspected pages
- **Pages touched**: N/A
- **Themes**: Factory skills, configured-agent dispatch, unattended triggers, and orchestration are already connected; factory schedule setup placement remains an open question
- **No-change reason**: No new qualifying links; below the 3-link docs-only threshold; restore both source credentials and verify factory-runtime access

## 2026-10-20 — No change (controlled manual test)

- **Run**: https://platform.staging.warp.dev/rBn42naTYeqJPuRZ7i7KOR/runs/01a15a70-a8d4-766d-9862-f3a5d90b9add
- **Source signals**: Peec available (native MCP), GSC available (read-only, in-memory); bounded 2026-09-20–2026-10-20 samples
- **PR**: N/A (no content PR)
- **Links proposed / added**: 0 proposed, 0 added; 5 existing journeys checked across 9 inspected pages
- **Pages touched**: N/A
- **Themes**: Factory skills, configured-agent dispatch, orchestration, and factory versus standalone automation; factory schedule setup placement remains an open question
- **No-change reason**: All 5 candidate journeys already linked on current main; below the 2-link threshold; manual test only, not a scheduled run or replacement baseline; native cron not exercised
## 2026-10-19 — PR opened

- **Run**: https://platform.warp.dev/runs/01a154ad-3d56-7289-87f0-fc185ecf4e4c
- **Source signals**: Peec available, GSC available
- **PR**: https://github.com/warpdotdev/docs/pull/930
- **Links proposed / added**: 7 proposed, 7 added
- **Pages touched**: guides/agent-workflows/how-to-run-unattended-agents.mdx, agents/capabilities/skills.mdx, platform/agents.mdx, factories/index.mdx, factories/automations.mdx, guides/agent-workflows/how-to-run-multiple-ai-coding-agents.mdx
- **Themes**: factories ↔ unattended triggers/skills/orchestration; standalone schedules vs factory automations
- **No-change reason**: N/A

## 2026-10-12 — PR opened

- **Run**: https://app.warp.dev/conversation/71b5b0c9-bfc8-4415-b938-9c44d5125ffe
- **Source signals**: Peec available, GSC available
- **PR**: https://github.com/warpdotdev/docs/pull/904
- **Links proposed / added**: 17 proposed, 17 added
- **Pages touched**: src/content/docs/platform/harnesses/claude-code.mdx, src/content/docs/platform/harnesses/codex.mdx, src/content/docs/guides/agent-workflows/how-to-run-multiple-ai-coding-agents.mdx, src/content/docs/agents/cli/cloud-and-orchestration.mdx, src/content/docs/platform/data-storage.mdx, src/content/docs/factories/factory-as-code.mdx, src/content/docs/agents/capabilities/computer-use/index.mdx, src/content/docs/platform/integrations/github.mdx, src/content/docs/platform/integrations/github-actions.mdx, src/content/docs/agents/cli/oz-cli/integration-setup.mdx, src/content/docs/agents/cli-agents/opencode.mdx
- **Themes**: cloud harness trigger destinations; multi-agent → schedules/factories; Computer Use artifacts ↔ storage/factories; scheduled agents from GitHub automation paths
- **No-change reason**: N/A

## 2026-10-05 — PR opened

- **Run**: https://app.warp.dev/conversation/319938e2-4420-4319-b40a-64f54fae74a2
- **Source signals**: Peec available, GSC unavailable
- **PR**: https://github.com/warpdotdev/docs/pull/801
- **Links proposed / added**: 8 proposed, 8 added
- **Pages touched**: src/content/docs/platform/team-access-billing-and-identity.mdx, src/content/docs/platform/integrations/github-actions.mdx, src/content/docs/enterprise/team-management/admin-panel.mdx, src/content/docs/reference/cli/api-keys.mdx, src/content/docs/guides/agent-workflows/how-to-run-multiple-ai-coding-agents.mdx, src/content/docs/platform/managing-cloud-agents.mdx, src/content/docs/platform/skills-as-agents.mdx
- **Themes**: bare Warp Factories GitHub App mentions → /factories/; multi-agent fleet workflows → standing factory workflows; team auth automation → scheduled agents
- **No-change reason**: N/A

## 2026-09-28 — PR opened

- **Run**: https://platform.warp.dev/runs/01a0e887-b181-7133-99c8-02f0b6db8041
- **Source signals**: Peec available, GSC unavailable
- **PR**: https://github.com/warpdotdev/docs/pull/801
- **Links proposed / added**: 10 proposed, 10 added
- **Pages touched**: src/content/docs/platform/agents.mdx, src/content/docs/platform/deployment-patterns.mdx, src/content/docs/platform/environments.mdx, src/content/docs/platform/faqs.mdx, src/content/docs/platform/integrations/github.mdx, src/content/docs/platform/integrations/index.mdx, src/content/docs/platform/orchestration/index.mdx, src/content/docs/platform/oz-web-app.mdx, src/content/docs/platform/triggers/scheduled-agents-quickstart.mdx
- **Themes**: software factory product discovery from GitHub App / cloud agent identity; schedules from environments and FAQs; factories vs ad hoc multi-agent fan-out
- **No-change reason**: N/A

## 2026-09-21 — PR opened

- **Run**: https://app.warp.dev/conversation/34b87238-2b8c-48eb-8ab5-bca94dba7d48
- **Source signals**: Peec available, GSC available
- **PR**: https://github.com/warpdotdev/docs/pull/775
- **Links proposed / added**: 8 proposed, 8 added
- **Pages touched**: src/content/docs/platform/viewing-cloud-agent-runs.mdx, src/content/docs/agents/capabilities/computer-use/index.mdx, src/content/docs/platform/oz-web-app.mdx, src/content/docs/guides/agent-workflows/run-a-software-factory-in-the-cloud.mdx, src/content/docs/guides/agent-workflows/how-to-run-multiple-ai-coding-agents.mdx, src/content/docs/agents/capabilities/slash-commands.mdx
- **Themes**: cloud-run inspection ↔ Computer Use/browser artifacts; multi-agent fan-out observability; software factory handoff/management surfaces; /plan → orchestration
- **No-change reason**: N/A

## 2026-09-14 — PR opened

- **Run**: https://platform.warp.dev/runs/01a0a06e-ac51-7b7c-b9b0-492023bff60f
- **Source signals**: Peec available, GSC available
- **PR**: https://github.com/warpdotdev/docs/pull/741
- **Links proposed / added**: 7 proposed, 7 added
- **Pages touched**: src/content/docs/agents/capabilities/computer-use/index.mdx, src/content/docs/platform/index.mdx, src/content/docs/agents/agent-memory/index.mdx, src/content/docs/guides/agent-workflows/how-to-run-unattended-agents.mdx
- **Themes**: Computer Use → schedules/integrations/harnesses; cloud agents hub → orchestration and Factories; Agent Memory cloud triggers; unattended agents → multi-agent fan-out
- **No-change reason**: N/A

## 2026-09-07 — PR opened

- **Run**: https://app.warp.dev/conversation/2e55a2ca-745a-44ba-b579-00703a526637
- **Source signals**: Peec available, GSC available
- **PR**: https://github.com/warpdotdev/docs/pull/691
- **Links proposed / added**: 5 proposed, 5 added
- **Pages touched**: src/content/docs/platform/harnesses/warp-agent.mdx, src/content/docs/factories/factory-dashboard.mdx, src/content/docs/agents/cli/reference.mdx, src/content/docs/agents/agent-memory/index.mdx, src/content/docs/agents/capabilities/codebase-context.mdx
- **Themes**: cross-harness multi-agent orchestration from Warp Agent and factory Sub-agents UI; CLI /handoff parity; harness hub from Agent Memory; cloud run viewing from Codebase Context
- **No-change reason**: N/A

## 2026-08-31 — PR opened

- **Run**: https://oz.warp.dev/runs/01a05855-a305-72b3-a85f-ce45a8ad7840
- **Source signals**: Peec available, GSC available
- **PR**: https://github.com/warpdotdev/docs/pull/662
- **Links proposed / added**: 11 proposed, 11 added
- **Pages touched**: src/content/docs/platform/harnesses/claude-code.mdx, src/content/docs/platform/harnesses/codex.mdx, src/content/docs/platform/self-hosting/index.mdx, src/content/docs/platform/handoff/index.mdx, src/content/docs/platform/orchestration/multi-agent-runs.mdx
- **Themes**: Claude Code/Codex cloud harnesses → schedules/Slack/orchestration; self-host observability and trigger routing; handoff/multi-agent launch paths to schedules, integrations, self-hosting
- **No-change reason**: N/A

## 2026-08-24 — PR opened

- **Run**: https://oz.warp.dev/runs/01a03449-1e89-737d-8dd1-825950d10c8c
- **Source signals**: Peec available, GSC available
- **PR**: https://github.com/warpdotdev/docs/pull/612
- **Links proposed / added**: 5 proposed, 5 added
- **Pages touched**: src/content/docs/agents/cli-agents/codex.mdx, src/content/docs/agents/cli-agents/opencode.mdx, src/content/docs/factories/index.mdx, src/content/docs/factories/factory-agents.mdx, src/content/docs/platform/harnesses/index.mdx
- **Themes**: Remote Control parity for CLI agents; factories/harnesses → multi-agent orchestration; factory automations → schedules
- **No-change reason**: N/A


## 2026-08-17 — PR opened

- **Run**: https://app.warp.dev/conversation/79e45390-6945-43b4-aa11-70e9ecd3061c
- **Source signals**: Peec available, GSC available
- **PR**: https://github.com/warpdotdev/docs/pull/546
- **Links proposed / added**: 11 proposed, 11 added
- **Pages touched**: src/content/docs/platform/environments.mdx, src/content/docs/agents/cli-agents/remote-control.mdx, src/content/docs/agents/getting-started/agents-in-warp.mdx, src/content/docs/platform/viewing-cloud-agent-runs.mdx, src/content/docs/platform/handoff/local-to-cloud.mdx
- **Themes**: overnight cloud runs, session steering/Remote Control, multi-agent orchestration, environments as trigger runtime
- **No-change reason**: N/A

## 2026-08-10 — PR opened

- **Run**: https://oz.warp.dev/runs/019fec30-13d2-7203-99ec-82a84f84c908
- **Source signals**: Peec available, GSC available
- **PR**: https://github.com/warpdotdev/docs/pull/497
- **Links proposed / added**: 13 proposed, 13 added
- **Pages touched**: agents/cli-agents/overview.mdx, agents/cli-agents/claude-code.mdx, agents/getting-started/agents-in-warp.mdx, platform/triggers/scheduled-agents.mdx, platform/deployment-patterns.mdx, platform/software-factory.mdx
- **Themes**: schedules/background agents, remote control/observability, multi-agent orchestration journeys
- **No-change reason**: N/A


## 2026-08-03 — PR opened

- **Run**: https://oz.warp.dev/runs/019fc823-8da1-7c1f-8fea-5be83c7ea3d5
- **Source signals**: Peec available, GSC available
- **PR**: https://github.com/warpdotdev/docs/pull/453
- **Links proposed / added**: 7 proposed, 7 added
- **Pages touched**: src/content/docs/platform/faqs.mdx, src/content/docs/agent-platform/capabilities/slash-commands.mdx, src/content/docs/platform/software-factory.mdx, src/content/docs/platform/agents.mdx, src/content/docs/platform/quickstart.mdx
- **Themes**: multi-agent orchestration discovery from FAQs, slash commands, software factory, agents, and cloud quickstart
- **No-change reason**: N/A

## 2026-07-28 — No change

- **Run**: https://app.warp.dev/conversation/356a1693-1140-4ac8-9de2-ef0995c04c60
- **Source signals**: Peec available, GSC available
- **PR**: N/A
- **Links proposed / added**: 2 proposed, 0 added
- **Pages touched**: N/A
- **Themes**: heavy demand to run and manage multiple agents in parallel and to run Claude Code + Codex together; the CLI-agents overview and Harnesses in Oz pages omit links to the multi-agent guide and orchestration model
- **No-change reason**: existing open AEO cross-link PR #396 — skipped per dedupe rule

## 2026-07-28 — No change

- **Run**: https://oz.warp.dev/runs/019fa9e8-cff8-710d-b615-18d88edad918
- **Source signals**: Peec unavailable, GSC unavailable
- **PR**: N/A
- **Links proposed / added**: N/A
- **Pages touched**: N/A
- **Themes**: none observed
- **No-change reason**: existing open PR #396 — skipped to avoid duplicate

## 2026-07-28 — PR opened

- **Run**: https://oz.warp.dev/runs/019fa9e8-cff8-710d-b615-18d88edad918
- **Source signals**: Peec unavailable, GSC unavailable
- **PR**: https://github.com/warpdotdev/docs/pull/396
- **Links proposed / added**: 3 proposed, 3 added
- **Pages touched**: src/content/docs/agent-platform/capabilities/slash-commands.mdx, src/content/docs/platform/faqs.mdx, src/content/docs/platform/software-factory.mdx
- **Themes**: agent/cloud-agent pages describe multi-agent coordination but omit links to the orchestration docs
- **No-change reason**: N/A

## 2026-07-28 — Snapshot stale

- **Run**: https://app.warp.dev/conversation/d77679e0-e39a-4e60-9e71-f08a6e3acfed
- **Source signals**: Peec unavailable, GSC unavailable
- **PR**: N/A
- **Links proposed / added**: N/A
- **Pages touched**: N/A
- **Themes**: none observed
- **No-change reason**: snapshot stale — 34 days old

## 2026-07-27 — Snapshot stale

- **Run**: https://app.warp.dev/conversation/b61aca9e-3f9b-40f4-ae5d-e1448b99160e
- **Source signals**: Peec unavailable, GSC unavailable
- **PR**: N/A
- **Links proposed / added**: N/A
- **Pages touched**: N/A
- **Themes**: none observed
- **No-change reason**: snapshot stale — 33 days old

