# Customer-Hosted Shared Factory Components Documentation

## Summary

Document customer-hosted shared factory components (Enterprise-only) across the Warp Factories documentation as generally available. Reorganize **Shared components** into a two-page sidebar group (`Overview & Warp-hosted` and `Customer-hosted components`), clearly distinguish Warp-hosted from customer-hosted components, explain how teams host and consume shared-source repositories, and update companion reference, MCP, dashboard, billing, and Enterprise pages.

## Product behavior

1. **Sidebar navigation (`src/sidebar.ts`)**
   - Replace the single `{ slug: 'factories/shared-components', label: 'Shared components' }` entry (`src/sidebar.ts:443`) with a collapsible `Shared components` group:
     - `{ slug: 'factories/shared-components', label: 'Overview & Warp-hosted' }`
     - `{ slug: 'factories/shared-components/customer-hosted', label: 'Customer-hosted components' }`

2. **Overview and Warp-hosted page (`src/content/docs/factories/shared-components.mdx`)**
   - Keep the existing URL (`/factories/shared-components/`) and preserve all existing heading anchors (`#extending-a-shared-blueprint`, `#extending-a-shared-worker`, `#ejecting-to-local-files`) so existing cross-links across `src/content/docs/factories/` remain valid.
   - Update frontmatter (`title`, `description`, `sidebar.label`) and the opening summary to cover both Warp-hosted and customer-hosted shared factory components.
   - Add a **Warp-hosted vs. customer-hosted** comparison table covering:
     - Hosting location (`warpdotdev/factory-components` vs. customer Git repository on GitHub, GitLab, or Azure DevOps)
     - Plan availability (Start, Scale, and Enterprise vs. Enterprise only)
     - Supported component kinds (`blueprint` and `worker` vs. all 8 kinds: `blueprints`, `workers`, `settings`, `runners`, `automations`, `scorers`, `routers`, `skills`)
     - Reference syntax (`warp/<name>@<constraint>` and `warp/<roster>/<name>@<constraint>` vs. `<alias>/<name>` and `@<alias>/<name>`)
     - Versioning (semantic version ranges `^`, `~`, exact version, `latest` vs. Git branch, tag, or 40-character commit SHA)
     - Updates (automatic re-sync on semver range with update holds vs. push-triggered automatic rollouts on GitHub, GitLab, and Azure DevOps when tracking a branch)
     - Customization and detachment (overlays/`params` plus dashboard **Eject** on Warp-managed definitions vs. `extends` and local `@<alias>/<name>` overrides; no dashboard **Eject**)
     - Factory MCP inspection tools (`list_warp_shared_factory_components` / `get_warp_shared_factory_component_definition` vs. `list_applied_shared_factory_components` / `get_shared_factory_component_definition`)
   - Link directly to `/factories/shared-components/customer-hosted/` from the overview and comparison section.
   - Clarify in existing Warp-hosted sections where mechanics (update holds, dashboard **Eject**, `warp/` constraints) apply only to Warp-hosted components.

3. **Customer-hosted components page (`src/content/docs/factories/shared-components/customer-hosted.mdx`)**
   - Create a combined feature documentation page following `.agents/templates/feature-doc.md` and the compression contract (`<=1500` words, at most two non-consecutive callouts).
   - Lead with a 1–3 sentence summary stating that customer-hosted shared factory components let Enterprise teams publish reusable factory components in their own Git repositories and import them into multiple factories.
   - **Availability and prerequisites**:
     - State that customer-hosted shared factory components require an **Enterprise** plan.
     - State that each shared-source repository must be listed in the consuming factory's `factory.yaml` `repositories` and be accessible through the team's connected GitHub, GitLab, or Azure DevOps integration.
   - **Hosting a shared-source repository**:
     - Document the required root manifest `warp-factory-component-exports.yaml` (`schemaVersion: v1alpha1`, optional `displayName`, optional `bundles`).
     - State that a shared-source directory must not contain `factory.yaml`.
     - State that a repository can host a shared source at the root or inside a subdirectory (consumers select the subdirectory with `path`).
     - Provide an inline directory tree showing all 8 component directories and file layouts:
       - `blueprints/<name>/blueprint.yaml` (and optional `stages/*.md`)
       - `workers/<name>/worker.md` (or legacy `agents/<name>/agent.md`)
       - `settings/<name>.yaml` (sparse `factory.yaml` settings blocks; excludes `schemaVersion`, `name`, `alias`, `repositories`, `codeForges`, `blueprint`, `coordinatorAgent`)
       - `runners/<name>.yaml`
       - `automations/<name>/automation.md`
       - `scorers/<name>/scorer.md`
       - `routers/<name>.yaml`
       - `skills/` (skill folders containing `SKILL.md`)
     - Provide an inline `warp-factory-component-exports.yaml` example defining named `bundles`.
   - **Importing components into a factory**:
     - Document `imports/<alias>.yaml` fields: `source` (shorthand `[<host>:]<owner>/<repo>[@<ref>]` or mapping `{ owner, repo, codeForge?, ref? }`), optional `path`, optional `bundles`, and per-kind `{ include, exclude }` selectors.
     - Document Git `ref` resolution rules: 40-character lowercase hexadecimal commit SHA, branch name, or tag name; branch wins over a tag with the same name; 64-character SHAs are unsupported; omitting `ref` tracks the repository's default branch.
     - Provide an inline `imports/<alias>.yaml` example.
   - **Referencing, extending, and overriding components**:
     - Document `<alias>/<name>` syntax for referencing imported components in `extends` and field references (such as `runner`, `worker`, or `blueprint.extends`).
     - Document direct-import local overrides using the `@<alias>/<name>` path convention (for example, `workers/@<alias>/<name>/worker.md`) and factory-level settings overrides in `factory.yaml` (removing an overridden key restores the shared default).
     - Document inheritance rules: up to 2 `extends` steps (or 3 when a local `@<alias>/<name>` override directly extends the imported component), mutually exclusive field replacement (for example, `model` vs. `harness`), and worker `params` / body customization.
     - Link to `/factories/factory-as-code/` for full schema details, cross-source references, and structured prompt parameters.
   - **Rollouts and version pinning**:
     - Explain that tracking a branch (explicit branch `ref` or omitted `ref` following the default branch) triggers automatic rollouts to following factories on pushes in GitHub, GitLab, and Azure DevOps.
     - Explain that pinning a tag or 40-character commit SHA holds the factory on that revision until the import file changes.
     - State that dashboard **Eject** is not used for customer-hosted components; customize locally with overrides or edit the shared-source repository directly.
   - **Inspecting applied components with Factory MCP**:
     - Document the two-step inspection workflow: call `list_applied_shared_factory_components` with `factory_uid` (following `next_offset` for pagination), then call `get_shared_factory_component_definition` with `factory_uid` and a returned `definition_id` to read the base definition (excluding local overrides).
     - Link to `/factories/factory-mcp/`.

4. **Factory definition as code (`src/content/docs/factories/factory-as-code.mdx`)**
   - Add `imports/` to the directory structure tree (`src/content/docs/factories/factory-as-code.mdx:36-73`).
   - Add `import.schema.json`, `shared_object_exports.schema.json`, and `settings.schema.json` to the JSON Schema table (`src/content/docs/factories/factory-as-code.mdx:138-152`).
   - Add an `## imports/<alias>.yaml` reference section covering `source` (shorthand and object forms, `codeForge` requirement when a factory uses multiple code forges), `path`, `bundles`, per-kind `include`/`exclude`, and `ref` rules.
   - Update `#### Extending a shared blueprint` (`src/content/docs/factories/factory-as-code.mdx:194-224`) and `## workers/<name>/worker.md` (`src/content/docs/factories/factory-as-code.mdx:808-847`), and note `extends` support across the other customer-hosted kinds (`settings`, `runners`, `automations`, `scorers`, `routers`), covering `<alias>/<name>` references, `@<alias>/<name>` override paths, and `extends` depth limits (2 steps, or 3 with a direct-import `@<alias>/<name>` override).
   - Add brief reference subsections for:
     - Cross-source references in shared-source directories (`{ source, path?, name }`, maximum depth 2).
     - Authoring structured prompt `<slot>` and `<choice>` parameters in shared blueprints and workers.

5. **Factory MCP (`src/content/docs/factories/factory-mcp.mdx`)**
   - Add `list_applied_shared_factory_components` and `get_shared_factory_component_definition` rows to the Tool reference table (`src/content/docs/factories/factory-mcp.mdx:141-165`), linking to `/factories/shared-components/customer-hosted/`.
   - Update the `Related pages` bullet for `/factories/shared-components/` (`src/content/docs/factories/factory-mcp.mdx:186`) to reference both Warp-hosted and customer-hosted components.

6. **Factory dashboard (`src/content/docs/factories/factory-dashboard.mdx`)**
   - Clarify in `### Shared blueprint and worker updates` (`src/content/docs/factories/factory-dashboard.mdx:77-84`) that update holds and **Eject** apply only to Warp-hosted shared components.
   - Note in `## Change factory settings` (`src/content/docs/factories/factory-dashboard.mdx:141-156`) that settings inherited from a customer-hosted shared `settings` block display their inherited or customized status and can be reset to shared defaults on Warp-managed definitions.

7. **Enterprise and billing pages**
   - `src/content/docs/support-and-community/plans-and-billing/factory-billing.mdx` (line 20): Mention customer-hosted [shared factory components](/factories/shared-components/customer-hosted/) in the **Enterprise** plan bullet.
   - `src/content/docs/enterprise/index.mdx`: Add a concise reference and link to customer-hosted [shared factory components](/factories/shared-components/customer-hosted/) under Key capabilities.

## Technical design

### Files to create
- `src/content/docs/factories/shared-components/customer-hosted.mdx`

### Files to modify
- `src/sidebar.ts:443` — Convert `Shared components` into a 2-item collapsible group.
- `src/content/docs/factories/shared-components.mdx` — Add comparison table, Enterprise availability, and link to `customer-hosted`; scope Warp-hosted-only mechanics clearly.
- `src/content/docs/factories/factory-as-code.mdx` — Add `imports/` to directory tree, add 3 JSON Schema rows (`import.schema.json`, `shared_object_exports.schema.json`, `settings.schema.json`), add `imports/<alias>.yaml` reference, update `extends` references across supported kinds, and add brief cross-source and `<slot>`/`<choice>` notes.
- `src/content/docs/factories/factory-mcp.mdx:141-186` — Add `list_applied_shared_factory_components` and `get_shared_factory_component_definition` to the Tool reference table and update Related pages.
- `src/content/docs/factories/factory-dashboard.mdx:77-84,141-156` — Scope update holds/Eject to Warp-hosted components and note shared settings override/reset status.
- `src/content/docs/support-and-community/plans-and-billing/factory-billing.mdx:20` — Include customer-hosted shared factory components under Enterprise.
- `src/content/docs/enterprise/index.mdx` — Add link to customer-hosted shared factory components.

### Reference snippet shapes to document

Root manifest (`warp-factory-component-exports.yaml`):
```yaml
schemaVersion: v1alpha1
displayName: Platform shared components
bundles:
  standard-review:
    workers: [reviewer]
    skills: [code-review]
```

Consumer import (`imports/<alias>.yaml`):
```yaml
source: github.com:acme/factory-components@main
path: platform
bundles:
  - standard-review
workers:
  include: [foreman, reviewer]
  exclude: [experimental-worker]
```

### Content design plan requirement for implementation PR
- Include a `## Content design plan` section in the implementation PR body using the full form (`.agents/templates/content-design-plan.md`) for the new `customer-hosted.mdx` page and short forms for the updated pages.
- Include `## Documentation risk` (`Risk: engineering-review-required`), `## Unverified claims`, and apply the `warpy-factory` label per `.agents/references/doc-quality-policy.md`.
- Follow `.agents/references/compliance-claims-policy.md` across all touched pages.

## Decisions

1. **Information architecture**
   - **Options considered:**
     - Option A: 2-page collapsible sidebar group (`Overview & Warp-hosted` at `/factories/shared-components/` + new `Customer-hosted components` at `/factories/shared-components/customer-hosted/`).
     - Option B: 3-page collapsible sidebar group (`Overview`, `Warp-hosted`, `Customer-hosted`), moving Warp-hosted content to a new slug.
     - Option C: Expand `/factories/shared-components/` in place as one page.
   - **Decision:** **Option A** (confirmed by requester). Preserves all ~30 existing internal links and anchors on `/factories/shared-components/` while giving customer-hosted hosting and consumption a dedicated, scannable page within the word budget.

2. **Cross-cutting page scope**
   - **Options considered:** Limit updates to `/factories/` only vs. update all pages that need updating across the docs site.
   - **Decision:** **Update all pages that need updating** (confirmed by requester), including `factory-as-code.mdx`, `factory-mcp.mdx`, `factory-dashboard.mdx`, `factory-billing.mdx`, and `enterprise/index.mdx`.

3. **Examples**
   - **Options considered:** Inline YAML and directory-tree examples in docs vs. adding/linking examples in `warpdotdev/warp-factory-examples`.
   - **Decision:** **Inline YAML and directory-tree examples in docs only** (confirmed by requester).

4. **Advanced mechanics and legacy manifest name**
   - **Options considered:** Cover cross-source references and structured prompt `<slot>`/`<choice>` authoring in full on `customer-hosted.mdx` vs. keep them brief in `factory-as-code.mdx`; document vs. omit the legacy manifest filename.
   - **Decision:** Keep cross-source references and structured prompt `<slot>`/`<choice>` authoring brief in `factory-as-code.mdx`, and **omit the legacy manifest filename** completely (confirmed by requester).

## Assumptions

- **Assumption:** Write all public docs assuming general availability of customer-hosted shared factory components without mentioning rollout status or flags (explicit requester instruction).
- **Assumption:** No compliance certifications, attestations, or regulatory claims are introduced by this change; `.agents/references/compliance-claims-policy.md` is respected throughout.
- **Assumption:** Dashboard UI descriptions in `factory-dashboard.mdx` describe behavior without adding UI screenshots, because this is a documentation-only change with no new web-app UI capture requirement.

## Out of scope

- Adding new example repositories or directories to `warpdotdev/warp-factory-examples` (deferred; inline docs examples suffice for this PR).
- Updating `warpdotdev/open-factory-spec`.
- Documenting internal rollout state or staging-only manifest filenames.

## Validation criteria

Run all commands from `/workspace/docs` and verify every check passes:

1. **Style lint**: `python3 .agents/skills/style_lint/style_lint.py --changed` exits `0` with no errors.
2. **Internal links and heading anchors**: `python3 .agents/skills/check_for_broken_links/check_links.py --internal-only` exits `0` with zero broken links or missing anchors.
3. **Compression contract**: `python3 .agents/skills/doc_quality_policy/check_compression_contract.py` passes for `src/content/docs/factories/shared-components/customer-hosted.mdx` (`<=1500` words, at most two non-consecutive callouts).
4. **Site build**: `npm run build` exits `0` with no MDX, Astro, or Starlight sidebar errors.
5. **Sidebar navigation check**: Confirm `src/sidebar.ts` renders the `Shared components` collapsible group with `Overview & Warp-hosted` and `Customer-hosted components`.
6. **Docs quality policy and compliance check**: Verify the implementation PR body includes `## Content design plan`, `## Documentation risk` (`Risk: engineering-review-required`), `## Unverified claims`, and the `warpy-factory` label; confirm no compliance-claims policy violations and no private rollout details or staging-only filenames appear in any file or PR text.
