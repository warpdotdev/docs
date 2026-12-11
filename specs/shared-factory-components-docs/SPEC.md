# Documentation for Warp shared factory components

## Summary

Document Warp-hosted **shared factory components** (blueprints and workers published by Warp at `https://github.com/warpdotdev/shared-factory-objects`) across `warpdotdev/docs`. Deliver the documentation as a pre-launch draft pull request on this branch and hold it until the feature and repository are publicly released.

## Product behavior

1. **Canonical terminology**: Public documentation standardizes on **shared factory components** for the feature, and lowercase **shared blueprint** / **hosted blueprint** and **shared worker** / **hosted worker** for individual resources. Public prose never uses the word "catalog" to name this feature.
2. **Core workflow summary and external link**: Documentation introduces the shipped `warp/core@^1` blueprint (`1.0.0`) and its three hosted workers (`warp/core/foreman@^1`, `warp/core/researcher@^1`, `warp/core/task-worker@^1`). It summarizes the stages (`research` and `work`, containing `triage`, `spec`, `implement`, `security-check`, and `review`), the human gates (`scoping`, `approval`, `handoff`), and the primary customization categories (`autonomy`, `merge_policy`, `pr_approval_policy`, `issue_tracking`, `bug_reproduction`, `visual_verification`). It links to `https://github.com/warpdotdev/shared-factory-objects` (`blueprints/core/`, `workers/core/`, and `changelog/`) for complete per-parameter declarations and release notes rather than duplicating parameter tables in `warpdotdev/docs`.
3. **Reference syntax and version constraints**: Documentation explains:
   - Blueprint references: `warp/<name>@<constraint>` (for example, `warp/core@^1`).
   - Worker references: `warp/<roster>/<name>@<constraint>` (for example, `warp/core/task-worker@^1`).
   - Supported constraints: exact canonical semantic version (`1.0.0`, no leading `v`, no build metadata), semver ranges (`^1`, `~1.0`), and `latest` (highest stable non-prerelease version, not constrained to a major version).
   - Immutability and yanked versions: published production versions are immutable; ranges and `latest` skip yanked versions, while exact version pins still resolve them.
   - Conflicting constraints: referencing the same hosted worker at two conflicting constraints in one factory definition fails validation.
4. **Extending blueprints and workers**: Documentation explains how to extend hosted components in factory definition files:
   - Blueprint `extends` on the root `blueprint` or on a nested stage (`blueprint.stages.<stage>.extends`), up to a maximum nesting depth of 2. Inline `worker`, `start`, and `stages` cannot be overridden directly on an extending blueprint or stage.
   - Blueprint overlay fields: `params.<stage>.<param>` (flat stage-name addressing; choices accept a bare string or `{ text: "..." }`; slots accept `{ text: "..." }` or `{ text: "" }`), `staffing.<stage>` and `staffing.foreman`, `workers.<warp/roster/name>: <local-worker>` (the replacement worker's constraint must admit the base blueprint's selected version), and `gateOverrides.<stage>.<gate>` (`null` to remove a gate, or `{ when, prompt, outputs }` to override it).
   - Worker `extends` in `workers/<name>/worker.md` (or legacy `agents/<name>/agent.md`) frontmatter with `params`. Other frontmatter overrides the base worker (`harness` merges field-by-field unless `type` changes; `model` and `harness` remain mutually exclusive).
   - Parameter guidance and caveats: recommend setting worker parameters in frontmatter `params` (using `additional_instructions` to append without replacing defaults) rather than the Markdown body; defining a local worker extension does not replace a hosted worker in an imported blueprint unless blueprint staffing or `workers` maps it; hosted workers do not install skill files (integration skills come from the extending factory); parameters customize instructions only and do not grant credentials, tool access, or permission to bypass protections; bot approval records self-review on a human-authored pull request and is not an independent second review; keep paired choices consistent across foreman and worker definitions.
5. **Automatic updates, update holds, and Eject (Factory dashboard)**: Documentation explains the runtime lifecycle and dashboard controls shipping in this release:
   - Factories with range or `latest` constraints automatically re-sync when Warp publishes a new admitted version.
   - The **Hosted Blueprint and worker updates** card in the factory dashboard displays version release notes.
   - When local customizations conflict with a new version, Warp places an update hold, keeps the factory running on the last applied version, and shows the **Warp Factory update blocked** modal with release notes and an automated repair option.
   - Warp-managed factories can **Eject** a hosted blueprint, hosted stage, or hosted worker into independent local files to edit the full definition. Eject is not currently supported for externally managed (GitHub, GitLab, or Azure DevOps) factories.
6. **Factory MCP tools**: Documentation adds the two read-only tools shipping in this release to `factory-mcp.mdx`:
   - `list_warp_shared_factory_objects` — browses Warp-hosted shared blueprint and worker names and available versions (optional `kind` and `name` filters).
   - `get_warp_shared_factory_object_definition` — returns the authored definition, structured prompt parameters, resolved version, and Markdown release notes for one hosted blueprint or worker.
   - Notes that `validate_factory_files` validates Warp-hosted references against the newest versions their constraints admit.

## Technical design

### Information architecture and file map

Implement **Option A (recommended)**: add one focused feature documentation page under **Factory configuration** and make concise, targeted updates to existing pages so each surface owns its canonical role without duplication.

| File | Change | Role |
| --- | --- | --- |
| `src/content/docs/factories/shared-components.mdx` (new) | Create combined feature documentation page (`<= 1,500` words) using `.agents/templates/feature-doc.md`. Covers what shared factory components are, `warp/core@^1` summary + link, version constraints, extending blueprints and workers (concise examples + link to `factory-as-code.mdx`), automatic updates, update holds + repair, and ejecting to local files. | Canonical home for the cross-cutting concept and lifecycle. |
| `src/sidebar.ts` (around line 444) | Add `{ slug: 'factories/shared-components', label: 'Shared components' }` under `Factory configuration` immediately after the `Workers` group. | Makes the page discoverable beside `Blueprints`, `Workers`, and `Skills`. |
| `src/content/docs/factories/factory-as-code.mdx` (`### blueprint` at line 186 and `## workers/<name>/worker.md` at line 712) | Add reference fields and short YAML/frontmatter examples for blueprint `extends`, `params`, `staffing`, `workers`, `gateOverrides`, reference syntax/constraints, and worker frontmatter `extends` and `params`. | Exhaustive schema and field lookup reference. |
| `src/content/docs/factories/blueprints.mdx` (line 9–81) | Add one short paragraph noting that a factory can start from a [shared blueprint](/factories/shared-components/) instead of authoring every stage from scratch, and add a `Related pages` link. | Discovery from the Blueprints overview without duplicating lifecycle docs. |
| `src/content/docs/factories/factory-agents.mdx` (line 16–100) and `src/content/docs/factories/factory-agents/configuration.mdx` (line 20–50, 132–137) | Add one short note that factories can extend [shared workers](/factories/shared-components/) (or eject a Warp-managed shared worker to edit its full configuration) and link to `/factories/shared-components/`. | Discovery from Worker docs without duplicating reference fields. |
| `src/content/docs/factories/factory-dashboard.mdx` (under `## View and edit a blueprint` at line 63 and `## Manage workers and automations` at line 75) | Add a concise subsection covering the **Hosted Blueprint and worker updates** card, **Warp Factory update blocked** holds and automated repair, and **Eject** for Warp-managed blueprints, stages, and workers (noting the external-repository limitation), linking to `/factories/shared-components/`. | Dashboard UI reference; keeps the page within compression discipline. |
| `src/content/docs/factories/factory-mcp.mdx` (Tool reference table at line 137–158) | Add rows for `list_warp_shared_factory_objects` and `get_warp_shared_factory_object_definition`, and note hosted-reference checking in the `validate_factory_files` row. | MCP tool lookup reference. |
| `.agents/references/terminology.md` | Add canonical entry for **shared factory components** (and rule against using "catalog" in public docs). | Keeps future docs and linting aligned. |

### Illustrative configuration snippets

Blueprint stage extension with overlay fields (`factory.yaml`):

```yaml title="factory.yaml"
blueprint:
  worker: foreman
  start:
    to: engineering
  stages:
    engineering:
      extends: warp/core@^1
      staffing:
        foreman: foreman
      workers:
        warp/core/task-worker@^1: task-worker
      params:
        implement:
          visual_verification: required
      gateOverrides:
        spec:
          approval: null
      to: end
```

Worker extension frontmatter (`workers/task-worker/worker.md`):

```markdown title="workers/task-worker/worker.md"
---
extends: warp/core/task-worker@^1
params:
  merge_policy: human_only
  additional_instructions:
    text: Follow the repository contribution guide when opening a pull request.
---
```

### Content design plan and docs-quality contract

The implementation PR must include:
- A `## Content design plan` section in the PR body (full form from `.agents/templates/content-design-plan.md` for `shared-components.mdx`, plus short-form notes for updated pages).
- `## Documentation risk` (`Risk: engineering-review-required`), `## Unverified claims` (accounting for any `{/* VERIFY: ... */}` markers such as pre-launch availability or live UI screenshots), and `## Usability validation` per `.agents/references/doc-quality-policy.md`.
- Deletion-only "Cut again" pass per `AGENTS.md` to keep `shared-components.mdx` at or below 1,500 words and avoid inflating `factory-dashboard.mdx` or `factory-mcp.mdx`.
- Compliance check per `.agents/references/compliance-claims-policy.md` (omit HIPAA; no unapproved compliance claims).

## Decisions

### 1. Information architecture: dedicated page vs. existing pages only

- **Option A (Recommended): Dedicated page `src/content/docs/factories/shared-components.mdx` under `Factory configuration` + targeted updates to existing pages.**
  - *Advantages:* Gives a cross-cutting feature (spanning both blueprints and workers, plus versioning, automatic updates, holds/repair, and eject) a single canonical home and shareable URL. Matches existing `Factory configuration` prior art in `src/sidebar.ts` (`Skills`, `Permissions`, and `MCP servers` are standalone pages because they cut across blueprints and workers; `Create from an existing definition` is a standalone page rather than folded into `factory-as-code.mdx`). Respects `AGENTS.md`'s 1,500-word budget: `factory-dashboard.mdx` (1,728 words) and `factory-mcp.mdx` (1,693 words) are already over budget, and `factory-as-code.mdx` (9,544 words) is a schema lookup reference rather than a conceptual/lifecycle guide. Provides a clean home when customer-authored shared components launch later.
  - *Disadvantages:* Adds one sidebar entry under `Factory configuration`.
- **Option B: Sections inside existing pages only (no new page).**
  - *Advantages:* Zero new sidebar entries; follows the default preference to update existing pages when a single page already owns the topic.
  - *Disadvantages:* No single existing page owns both blueprints and workers. Splitting versioning, updates, holds, and eject across `blueprints.mdx`, `factory-agents.mdx`, `factory-as-code.mdx`, and `factory-dashboard.mdx` fragments the reader journey, forces repeated caveats (violating `AGENTS.md` "Say it once"), and pushes already-long pages further over the compression budget.
- **Why Option A won:** Shared factory components do not belong exclusively to Blueprints or Workers, and existing Factory docs prior art places cross-cutting configuration concepts in standalone pages under `Factory configuration`. *(If the requester prefers Option B during spec review, omit `shared-components.mdx` and `src/sidebar.ts`, place the conceptual overview and `warp/core@^1` summary in `blueprints.mdx` with a worker cross-link from `factory-agents.mdx`, and keep schema/UI/MCP details in `factory-as-code.mdx`, `factory-dashboard.mdx`, and `factory-mcp.mdx`.)*

### 2. Canonical public terminology

- **Options:** "Warp shared factory objects" vs. "shared factory components" vs. "shared blueprints and workers".
- **Winner:** **shared factory components** (confirmed by requester; aligns with `shared-factory-objects/README.md`). Never use "catalog" in public docs.

### 3. Depth of `warp/core@^1` parameter documentation

- **Options:** Exhaustive per-parameter tables inline in `warpdotdev/docs` vs. summary of workflow, workers, parameter categories, and caveats with links to `https://github.com/warpdotdev/shared-factory-objects`.
- **Winner:** Summarize and link (confirmed by requester). Parameters change semi-frequently, so linking to the public repository avoids stale reference tables.

### 4. Launch timing and release scope

- **Decision:** Hold the implementation as a pre-launch draft pull request until launch. Include all surfaces shipping in this release: blueprint/worker `extends` and overlays, version constraints, `warp/core@^1` summary, dashboard updates card, update holds + automated repair modal, **Eject** for Warp-managed factories, and the two Factory MCP tools (`list_warp_shared_factory_objects`, `get_warp_shared_factory_object_definition`).

## Assumptions

- **Assumption:** `https://github.com/warpdotdev/shared-factory-objects` will be public at launch, so direct links to `README.md`, `blueprints/core/`, `workers/core/`, and `changelog/` will resolve for external readers. Because the repository is private before launch, external link checks against that URL cannot pass until it is made public; record that limit in the PR body.
- **Assumption:** No live production UI screenshots are captured before launch; add a single `{/* VERIFY: ... */}` marker (or note in `## Unverified claims`) if visual captures of the dashboard updates card, blocked-update modal, or Eject menu are deferred until launch.
- **Assumption:** Because `factory-dashboard.mdx` (1,728 words) and `factory-mcp.mdx` (1,693 words) already exceed 1,500 words, additions to those pages stay minimal and are justified in the PR body's compression check.

## Out of scope

- **Customer-authored shared factory components:** Cross-repository imports, team-scoped namespaces, and shared settings/runners/skills are not shipping in this release and must not appear in public docs.
- **Staging/test objects:** Ignore `blueprints/test-core/` and `workers/test-core/` in `warpdotdev/shared-factory-objects`.
- **Internal implementation details:** Never mention internal feature-flag names, private server paths, or internal rollout mechanics in public docs, PR bodies, or public comments.
- **Unsupported compliance claims:** Follow `.agents/references/compliance-claims-policy.md`; never mention HIPAA or unapproved compliance commitments.

## Validation criteria

All commands run from the `warpdotdev/docs` repository root after implementation:

1. **Style lint passes on all changed files:**
   - Command: `python3 .agents/skills/style_lint/style_lint.py --changed`
   - Expected: Exit code `0`, no errors.
2. **Internal link check passes:**
   - Command: `python3 .agents/skills/check_for_broken_links/check_links.py --internal-only`
   - Expected: Exit code `0`, zero broken internal links or anchors (including all links to `/factories/shared-components/` if Option A is approved).
3. **Production site build succeeds:**
   - Command: `npm run build`
   - Expected: Exit code `0`, Astro Starlight build completes cleanly.
4. **Compression contract check:**
   - Command: `python3 .agents/skills/doc_quality_policy/check_compression_contract.py` (for each changed/added page, recording any justified pre-existing overage on `factory-dashboard.mdx` or `factory-mcp.mdx`).
   - Expected: `shared-components.mdx` is `<= 1,500` words and within the callout budget (`<= 2` callouts, never consecutive).
5. **Terminology and public-safety grep checks on changed docs files:**
   - Verify zero occurrences of `catalog` referring to shared factory components (note: existing unrelated occurrences such as "harness's catalog" in `factory-agents/configuration.mdx` or "as a catalog" in `factory-mcp.mdx` line 140 must not be confused with the new feature).
   - Verify zero occurrences of `test-core`, internal flag names, private server file paths, customer-shared-component syntax, or `HIPAA`.
6. **PR contract checks:**
   - Verify the draft PR carries the `factory:docs-factory` and `warpy-factory` labels, remains in draft state until launch, and includes `## Content design plan`, `## Documentation risk`, `## Unverified claims`, and `## Usability validation` sections.
7. **Visual proof (docs site render):**
   - If Option A is approved, verify the rendered `/factories/shared-components/` page and sidebar placement in a local `npm run preview` build using `computer_use` (screenshot of the rendered page and sidebar navigation), or record any environment blocker explicitly in the PR body.
