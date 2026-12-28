---
name: draft_docs
description: Draft new Warp documentation pages or update existing ones using established style conventions, with optional source code context from warp-internal and warp-server.
---

# Draft Docs

This skill guides the process of drafting new documentation pages or updating existing ones for Warp's documentation (referred to as "docs"), which lives at https://docs.warp.dev. All style rules, content type structures, formatting standards, and terminology live in `AGENTS.md` at the docs repo root. That file is the single source of truth and must be read before drafting or revising docs.

## How to use

Invoke this skill with any context that describes what you want to document:
- PRDs or feature specs
- Slack threads or meeting notes
- Existing documentation that needs updating
- A description of a feature or concept
- AEO, SEO, Peec, or answer-engine source data that should inform a draft

Example: "Use the draft_docs skill to write docs for [feature name] based on this PRD: [context]"

## Workflow

When this skill is invoked, follow these steps in order:

### 1. Gather context
Review all provided context (PRD, spec, existing doc, etc.). Identify:
- What feature or topic is being documented
- Key user benefits and capabilities
- Technical details that need explaining

**If no spec was provided, go looking for one.** "Provided" assumes a requester, and a
scheduled run has none — which is how automated drafts end up with an audience invented from a
one-line changelog bullet. Check warp-server for a `specs/<id>/PRODUCT.md` matching the
feature. Only some specs have one, and `TECH.md` is the implementation plan, not the product
reasoning.

Use it for framing only: audience, problem, goals, and explicit non-goals. Per step 6 it is
never verification for labels, flags, or defaults, and it is never evidence that a feature
shipped. Never quote it into a page — warp-server is private and specs describe unshipped
plans. If none exists, proceed without one and note the absence in the content design plan
rather than inventing an audience.

### 1.5. Create an AEO brief when source data drives the request
If the request mentions AEO, SEO, Peec, answer-engine visibility, search-query vocabulary, content gaps, or whether to create a new page versus update an existing page, read `.agents/skills/aeo_brief/SKILL.md` and create the brief before drafting. Use the brief to decide:
- Which page or section should change
- Which user/search vocabulary belongs in the draft
- Which product terms or UI surfaces need precise naming
- Which topics to avoid because they duplicate existing docs or create a junk-drawer page
- Which questions require human review before publishing

### 2. Clarify placement
Ask the user where the doc should live. The docs are organized into sections, with navigation configured in `src/sidebar.ts`:
- `src/content/docs/terminal/` and `code/` - Terminal and coding workflows
- `src/content/docs/agents/` - Agent capabilities and CLI references
- `src/content/docs/platform/` - Standalone cloud agents and shared infrastructure
- `src/content/docs/factories/` - Factory workflows, APIs, SDKs, and operations
- `src/content/docs/support-and-community/` - Support → `docs.warp.dev/support-and-community/`
- `src/content/docs/enterprise/` - Enterprise → `docs.warp.dev/enterprise/`
- `src/content/docs/changelog/` - Changelog → `docs.warp.dev/changelog/`

Also clarify: Is this a new page or an update to an existing page?

### 3. Read the style guide
Read `AGENTS.md` in the docs repo root. This is required — it contains all voice/tone rules, formatting standards, content type structures, terminology, and the quality checklist. Do not draft without reading it first.

Read and apply `.agents/rules/warp-positioning.md` as the canonical positioning source and `.agents/references/terminology.md` for names. Use `.agents/references/writing-examples.md` when drafting or materially revising explanatory copy. Check definitions, openings, and descriptions against the infrastructure/workflow distinction before drafting. Do not define a customer's factory as a team of agents. Preserve shipped role names. Positioning is not evidence of shipped behavior or compatibility.

### 3.5. Confirm the doc should exist, then design it

Two gates, in order. Both come before you open a template.

**First, should this doc exist at all?** Apply `.agents/references/docs-worthiness-criteria.md`.

How much of the gate applies depends on who is asking:

- **Automated runs** (`missing_docs` drift-watch, or any scheduled agent) apply the **full gate**. The default is no docs and the burden is on the change to earn a page. Record the verdict with the gate it passed and the concrete evidence — a setting key, CLI flag, quoted error string, changed default, API field, or (for Gate 4) the newly possible job plus the in-product surfaces you checked and found silent. If nothing passes, say so and stop; "this is new and users should know about it" is not a reason to write a page.
- **A person asking directly** is subject to **Gate 0 only**. Gate 0 is a factual check — has this shipped, is the surface public — and a requester can simply be wrong about it, so verify it and stop if it fails. Drafting for an unshipped feature is the most common failure regardless of who asked.

  Gates 1 through 4 are judgment, and a person requesting the page usually has context you do not: the roadmap, the support queue, a conversation you were not in. **Do not decline their request on Gates 1-4.** If something looks off — an existing page already covers the surface, or the change looks like a pure UI affordance — say so once, then defer to their answer and proceed.

When the change passes, choose the outcome explicitly: **update an existing page** (preferred), **new page**, or **no docs**. Prefer updating whenever a page already covers the surface. When Gate 4 is the only gate it passed, the outcome is capped at an update.

**Second, what should the doc be?** Pick the form with the routing rule in `.agents/references/content-design-plan.md`: a new page gets the full form in `.agents/templates/content-design-plan.md`, an update that adds a concept gets the three-line short form, and a correction gets no plan. Use the reference for what each field is asking.

The plan decides the content type — step 4 records that decision rather than making it. Starting at the template produces pages shaped by the template instead of by the reader's need.

**When a person invoked this skill, present the plan and wait before drafting.** This is the checkpoint: redirecting the audience or content type now costs a conversation, and after the prose exists it costs a rewrite. Do not skip it just because the requester seems confident about what they want.

Carry the completed plan into the PR body as a `## Content design plan` section either way. In an unattended run there is no one to present it to, so the PR body is the only place a human will see the reasoning.

Small corrections listed under "When a plan can be skipped" in that reference are exempt from both gates.

### 4. Identify the content type and template
Record the content type chosen in the design plan, and pick its template and type-specific skill from this table. If drafting has diverged from the plan's chosen type, revisit the plan rather than silently switching templates.

| Content type | Use when | Template | Skill |
|---|---|---|---|
| **Conceptual** | Explains what/why, no procedures | `.agents/templates/conceptual.md` | `draft_conceptual` |
| **Procedural** | Step-by-step task instructions | `.agents/templates/procedural.md` | `draft_procedural` |
| **Quickstart** | Fast path to a working result | `.agents/templates/quickstart.md` | `draft_quickstart` |
| **Reference** | Structured information for lookup | `.agents/templates/reference.md` | `draft_reference` |
| **Troubleshooting** | Problem → cause → solution | `.agents/templates/troubleshooting.md` | `draft_troubleshooting` |
| **FAQ** | Rarely — cross-cutting questions with no canonical home | `.agents/templates/faq.md` | `draft_faq` |
| **Tutorial** | Full workflow walkthrough (Guides section) | `.agents/templates/guide-page.md` | `draft_guide` |
| **Feature documentation** | Combined conceptual + procedural (most common) | `.agents/templates/feature-doc.md` | `draft_feature_doc` |

Two of these carry admission rules rather than just structure, and both are checked in review:

- **FAQ** defaults to "not an FAQ." All three admission rules in `AGENTS.md` must hold before you create or extend one. Most FAQ-shaped content belongs on the page that owns the topic.
- **Quickstart vs. tutorial** is a scope decision, not a location one. A quickstart serves one bounded task with necessary first-use teaching; its time and word budgets are review signals (AGENTS.md → Quickstart). A tutorial walks a full workflow and requires that a quickstart already exists. "Guides" is the section name and holds both.

Once the content type is identified:
- Use the corresponding **template** as the starting scaffold for the page.
- If a **type-specific skill** exists (listed above), read it for additional rules and examples specific to that content type.
- Follow the structure and rules for the identified type in `AGENTS.md`.

### 5. Research existing patterns
Read 2-3 strong examples in the target section to match existing patterns and conventions.

### 6. Research source code (if needed)
Before verifying claims, read and apply `.agents/references/compliance-claims-policy.md`. Omit HIPAA and unsupported compliance promises from customer-facing content; record missing Security or Legal approval in the internal handoff or PR evidence, not a public `VERIFY` marker. This exception overrides the generic source and marker options below.

For technical accuracy, optionally look in Warp's source repositories:
- **warp-internal** - Client-side code (Rust, Swift, etc.)
- **warp-server** - Server-side code (Go)

To find these repos, search for directories named `warp-internal` and `warp-server` on the user's machine. If not found, ask the user where the repos are located.

Use source code to verify technical behavior, understand feature implementation, and find accurate terminology.

When the draft names UI labels, Settings paths, CLI flags, default permissions, plan eligibility, or platform support, treat source (or a live build) as required verification, not optional color. A PRD or spec is not verification: labels and flag names routinely change between spec and ship.

**Server-backed claims also need a production rollout check.** Source proves a field or behavior exists, not that customers have it: warp-server ships code with flags off in production, and the Factory file schemas publish fields regardless of flag state. Before naming a field, endpoint, default, or behavior that warp-server implements, run:

```bash
python3 .agents/skills/doc_quality_policy/server_rollout.py check NAME [NAME ...]
```

Replace `NAME` with the user-facing names you are about to write, such as a schema field or an endpoint path segment. If a related flag is off in production, the claim fails Gate 0: leave it out of the page, and record the deferral in the PR as "a server flag is off in production." Do not paste the script output or flag names into the PR; this repo is public. If no warp-server checkout is available, treat the claim as unverified (option 1 or 2 below).

If you cannot verify a claim (for example, the source repos are not available in this environment), do not guess and do not silently drop it. Choose one of these, and record the claim either way:

1. **Omit the claim** - Write around it when the page still works without it. Describe the action without naming the exact flag, or link to the reference page that will carry the detail.
2. **Include it with an inline marker** - Keep the spec's wording and flag it in an MDX comment next to the claim: `{/* VERIFY: flag name from PRD, unconfirmed against warp-internal */}`. When the unverified claim is in a heading, put the marker on its own line immediately after the heading. MDX comments inside headings fail the build with `Unsupported MDX expression in heading`.

Keep a running list of every unverified claim as you draft. Reporting that list is required — see step 9.5.

### 6.5. Critical formatting rules

These rules are frequently violated by agents. Apply them carefully during drafting:

- **Product name variables** — For any product name in `src/data/vars.ts`, use the variable instead of the hardcoded string. Add `import { VARS } from '@data/vars';` immediately after the frontmatter closing `---`. Use `{VARS.KEY}` in MDX prose (e.g. `{VARS.WARP_AGENT_CLI}` not "Oz CLI"). Use `{{TOKEN}}` directly in frontmatter YAML values (e.g. `title: "{{WARP_AGENT_CLI}} reference"`). Key vars: `WARP_AGENT_CLI`, `WARP_AUTOMATION_PLATFORM`, `WEB_APP`, `WEB_APP_URL`, `DASHBOARD`, `AGENT_MODE`, `WARP_DRIVE`. See `src/data/vars.ts` for the full list.
- **Capitalize "Warp Factories", lowercase "factory"** — Write `Warp Factories` (always plural and in full) for the platform, and lowercase `factory` for an individual instance. Never write bare capitalized `Factory` mid-sentence or singular `Warp Factory` (except verbatim UI labels or allowed compounds such as `Factory MCP`). ✅ "Configure a factory in Warp Factories." ❌ "Configure a Factory in Warp Factory."

- **Sentence case for all headings (H1–H4)** — Capitalize only the first word and proper feature names. ✅ `## How it works` ❌ `## How It Works`
- **Descriptive, specific headings** — Beyond correct case, a heading should name the specific topic so readers and agents can scan the page and extract a self-contained answer. Prefer the concrete object or outcome over a vague section label. ✅ `## How key type affects billing and GitHub access` / `## Configuring Workload Identity Federation` ❌ `## More details` / `## Overview` / `## Additional information` / `## Other`
- **Frontmatter `description` is a standalone search summary** — One to two sentences, roughly 50–160 characters, stating the user benefit and primary keywords. It must make sense out of context, in a search result or an AI citation. ✅ `description: Environments keep cloud agents on a consistent toolchain across every trigger.` ❌ `description: This page describes environments.` ❌ a description that only restates the title
- **Bold + dash format for feature lists** — `* **Term** - Description`, not `* Term: Description` and not `* **Term** — Description`. Use a hyphen with spaces around it as the separator after the lead term. Agent names and non-clickable UI field labels remain unbolded even in lists; use lowercase generic roles and quoted field labels. Closing link lists use the link-first format below instead.
- **Closing link-list format** — Follow `AGENTS.md` → Closing section: `* [Destination title](URL) - Short description`, with no bold wrapper or redundant label. Descriptions are optional; when useful, capitalize the first word, preserve proper-name casing, and omit terminal punctuation. Explain why to open the page rather than repeating its title. Use a spaced hyphen, never an em dash, en dash, or colon. Apply this to both `## Related pages` and `## Next steps`, even when an existing example uses a different style.
- **Unordered list marker is `*`** — Match the templates and existing docs. Reserve `-` for nested lists whose parent already uses `*`; use `1.` for numbered procedures. ✅ `* **Codebase Context** - Warp indexes your Git-tracked codebase` ❌ `- **Codebase Context** - ...` as the top-level marker on a new page
- **Tables or parallel bullets for comparison and reference data** — When you present two or more parallel items (key types, plan tiers, environments) or structured reference data (API endpoints, parameters), use a Markdown table or tightly parallel bullets instead of one dense paragraph. ✅ a table with one row per API endpoint, or parallel `**Personal API keys**` / `**Agent API keys**` bullet groups ❌ a single paragraph mixing both key types and their billing rules
- **Bold for UI elements** — Use `**Save**` not `` `Save` `` after action verbs like "click"
- **Quotes for non-clickable field labels** — If a name labels a field but is not itself clickable, put it in quotation marks, not bold. Bold only interactive controls with their own visible labels and the option the reader selects. ✅ `In the "Harness" dropdown, select **Claude Code** or **Codex**.` ❌ `In the **Harness** dropdown, select **Claude Code**.` ❌ `Choose **Claude Code** in the **Harness** field.`
- **Bold per-segment for Settings paths** — Use `**Settings** > **AI** > **Knowledge**` not `` `Settings > AI > Knowledge` ``
- **Orient the reader before every Settings path, CLI command, or URL** — On first reference in the page, name the app or tool. ✅ `In the Warp app, go to **Settings** > **AI** > **Knowledge**.` ❌ `Go to **Settings** > **AI** > **Knowledge**.`
- **Verify labels, flags, and defaults against source** — Before documenting a button name, Settings path, CLI flag, permission default, or eligibility rule, confirm it in `warp-internal` / `warp-server` or the live UI. ✅ `warp --auto-approve` after checking `TuiArgs` ❌ inventing `--fast-forward` from memory or an old PR description
- **Qualify plans by product** — Follow the glossary's product-qualified plan rule. Separate Warp Agent plans from Warp Factories plans before describing eligibility, balances, upgrades, or seat billing. Write “the Scale plan for Warp Factories,” not “Warp Factories Scale,” and never blend plan names from the two offerings into one list. Keep each product's billing path beside its instructions.
- **Document durable behavior, not ephemeral chrome** — Prefer workflows, shortcuts, and outcomes that stay true when styling shifts. Drop glyph colors, pixel-level layout narration, and other pure presentation detail unless the reader must recognize them to succeed. ✅ "Press `Ctrl+C` once to stop the in-progress response." ❌ a full inventory of pending/running/failed glyph colors
- **State availability honestly** — If a capability is preview-only, platform-limited, interactive-only, or not yet in cloud agents, say so next to the claim. Never describe limited-preview behavior as generally available. ✅ "Linux post-processing adds smart cut; macOS applies a uniform speedup." ❌ listing smart cut as a property of every recording
- **Cover team-wide and admin effects** — For integrations and team features, state who can install, whether every teammate gets access immediately, and any per-user auth or admin steps on the external system. ✅ "A Jira admin must install the app; each teammate links their own account for run attribution." ❌ setup steps that only describe the installer's happy path
- **Opening and section order serve the reader's task** — Put the answer, decision, or first action near the top. State a how-to's outcome and prerequisites before dependent steps. Lead reference material with the definition or behavior being looked up. Order requirements before setup, setup before usage, and usage before advanced options (AGENTS.md → Opening paragraphs and Procedural).
- **Keep error messages out of the main flow** — Do not weave full error strings through conceptual or procedural sections. Put them in a dedicated `## Troubleshooting` section near the end, formatted symptom → cause → fix. ✅ one Troubleshooting section with the exact error as a bold lead-in ❌ repeating the same error callout after every step
- **Use callouts sparingly** — Prefer body prose. At most one or two callouts per page unless the content type template requires more, never two callouts back to back, and at most one per section. ✅ a single `:::note` for a non-obvious prerequisite ❌ a `:::note` / `:::tip` after every subsection
- **No AI-ism buzzwords or meta-openers** — Never open with "This page covers/explains/walks through..."; state the thing itself. Avoid marketing adjectives (seamless, powerful, robust, comprehensive), inflated verbs (leverage, streamline, empower, unlock), restated cause-and-effect ("This process ensures..."), and recap lines. See AGENTS.md → Voice & tone for the full lists. ✅ "Run agents directly in your GitHub Actions workflows using `oz-agent-action`." ❌ "This page covers how the integration works, how to set it up, and common automation patterns."
- **Keep source comments rare** — Do not add comments that restate a sidebar item's hierarchy, label, or obvious grouping. Add a short comment only for a non-obvious invariant, compatibility constraint, or behavior that the code cannot make clear. Never compare unrelated sidebar sections merely to justify a local choice. ✅ no comment next to a straightforward `label: "Benchmarks"` entry in `src/sidebar.ts` ❌ `// Benchmarks sits outside Measure and improve because…` restating navigation the sidebar already shows
- **Define in plain language; use examples to resolve uncertainty** — Before jargon-heavy configuration, give one to three plain sentences explaining the concept. Check whether a nearby command, configuration, or procedure already demonstrates it before adding an example. Follow AGENTS.md → Define, show, link; an example earns its place by clarifying a choice or result, not by repeating the definition.
- **Cut length before shipping** — Brevity is a drafting rule, not only a review checklist item. After the first complete draft, run a deletion-only "Cut again" pass (AGENTS.md → Voice & tone → Cut again): remove framing lines, restated cause-and-effect, internal implementation detail the reader cannot act on, and boilerplate a parent page already owns. Prefer one concrete sentence over a paragraph that re-explains the same step. A page past ~1500 words usually still has padding — cut first; split only if the remaining content still does not fit. ✅ a setup section that states only the required clicks and links out for credential types ❌ a multi-paragraph walkthrough of harness internals on a how-to page
- **Document the user-visible model, not internal architecture** — Internal components (orchestrators, control planes, lifecycle state machines) get at most one sentence, and only when the reader can act on them. ✅ "Warp tracks every run. Check its status from the CLI, the API, or the dashboard." ❌ "The orchestration layer runs on Warp's servers (cloud control plane) and tracks lifecycle state (created → running → completed/failed)." / ❌ a public how-to that narrates how validation walks the AST
- **Descriptive link text, and no dead-end pages** — Never use "here", "this page", or a bare URL as link text. End every new page with `## Next steps` (quickstarts and tutorials) or `## Related pages` (every other type), containing at least one internal link whose anchor names the destination topic. Do not use "Further reading" or "See also". ✅ `Learn more about [Codebase Context](/code/codebase-context/)` ❌ `Click [here](/code/codebase-context/)` ❌ ending a new feature page with no cross-links
- **Separate instructions and clarify the actor** — Give each instruction its own sentence, not a semicolon joining separate actions. Keep details of one action together. Distinguish reader actions, automatic product behavior, and other people's responsibilities. Replace an ambiguous pronoun with the specific name. Rewrite conditional or multi-clause wording until it has only one reading (AGENTS.md → Language guidelines).
- **Order instructions for the reader's decision** — Distinguish applicability conditions from reader goals. Lead with a condition when readers must decide whether, when, or by whom to act. Name the goal before the destination when readers choose where to make a change. In established procedures, give the location and action directly. Keep procedure-wide requirements in prerequisites. Don't repeat established conditions or reorder clear behavior explanations solely to enforce a preferred order (AGENTS.md → Separate instructions and clarify their order).
- **Screenshots for hard-to-describe UI** — When a page documents a visual surface (statusline chips, tab bars, settings panes, multi-control layouts, benchmark editors), include a screenshot after the prose that introduces that surface. Prefer prose for straightforward clicks, and prefer one well-placed figure over repeating the same surface. Always use descriptive alt text, never "screenshot". Wrap every UI screenshot in `<figure style={{ maxWidth: '563px' }}>` using a standard width from `AGENTS.md` → Screenshot sizing standards (`563px` default for broad surfaces, `375px` for narrow UI, `300px`/`350px` for compact controls, `736px` only when narrower clips text). Do not invent or request screenshots of internal-only, flagged, or unfinished UI. ✅ a statusline screenshot in `<figure style={{ maxWidth: '563px' }}>` after the paragraph that names the chips ❌ a bare Markdown screenshot image or describing chip layout in a long paragraph with no image when humans keep asking "should we include a screenshot?"
- **Orientation media goes early; never stack videos** — When a page has a product demo video or a wide orientation screenshot, place the highest-level one near the top of the page (after the opening paragraph or key-features list), not buried after long conceptual sections. Never place two `<VideoEmbed>` blocks back to back — pick the better orientation video for above-the-fold, and link or place the second one later next to the section it illustrates. ✅ one overview video after the intro, with a second demo only under the matching how-to section ❌ two consecutive `VideoEmbed`s mid-page with no prose between them
- **`VideoEmbed` requires a specific `title`** — Every `<VideoEmbed>` must include a `title` prop that names the integration, workflow, feature, or task shown. ✅ `<VideoEmbed url="..." title="Warp Agent CLI conversation transcript walkthrough" />` ❌ `<VideoEmbed url="..." />` or a generic title like `"video"` / `"demo"`

### 7. Draft the doc
Create the documentation using the appropriate template from `.agents/templates/`. Follow the structure for the identified content type and all rules in `AGENTS.md`. Each template includes visible bracketed instructions explaining what to put in each section.

During the final edit, apply AGENTS.md → Cut again and Procedural → Reader-understanding test. Check both excess and omission: remove detail that adds no understanding, then reread for missing actors, required actions, decisive context, and expected results. Combine related actions or narrow an example when deletion alone leaves clumsy prose. A concept explained elsewhere may still be necessary beside a step for a direct-arrival reader. Omit optional scaffold sections rather than filling them with repetition.

At each decision point, explain when to use each option and where to make the change. State consequences beside the choice. Use a realistic example to resolve uncertainty about an option, value, or expected result. Verify the details that affect its outcome (AGENTS.md → Reader goals, control, and evidence and Define, show, link).

For each setup procedure:

* State what the reader is configuring before listing fields or example names. For example, say "Create an automation that checks broken links" before giving the automation's name.
* Explain what each selected agent, environment, or credential is used for. Give the field, command, or file to change and the value to use.
* Show how to edit or select an existing agent or resource when the task supports reuse. For file-based setup, identify the existing file or agent directory instead of assuming the example name matches every factory.
* Separate configuration choices, tool and credential access, skill or prompt instructions, and test execution into distinct steps or groups of related steps. Do not imply that writing a skill installs tools or grants access.
* Put safety limits beside the action they restrict and inside any prompt that readers can copy separately.
* Explain the sample test input. Require test credentials only if that test needs authentication. Apply configuration changes before testing, and name the behavior and evidence to check; do not treat a completed run as proof.
* After editing a sentence, reread the whole paragraph and the surrounding steps. Check that the purpose is still clear, references are unambiguous, and actions remain in the correct order.

When readers can combine this procedure with another:

* Identify which event starts each task and which agent receives it.
* Check whether one input can match several rules. Say whether that is intended. If only one rule should act, give conditions that prevent the other rules from matching.
* Preserve existing filters and exclusions when adding new ones. Do not replace an existing exclusion list with only the new value.
* Explain what happens to inputs that match none of the specialized rules.
* Verify whether the changes affect new tasks, existing conversations, or both. Do not claim that changing a rule transfers work to another agent without verifying that behavior.
* State what passes to the next stage, what result it returns, where it stops, and which decisions require human approval.
* Test matching, overlapping, and unmatched inputs, plus an existing conversation when continuation is supported. Give the expected result for each case and record tests that could not be run.

These checks follow [Order from intent to technical detail](../../../AGENTS.md#order-from-intent-to-technical-detail), [Procedural](../../../AGENTS.md#procedural), and [Check connected procedures](../../../AGENTS.md#check-connected-procedures) in `AGENTS.md`.

Record an editorial verdict in the PR rationale: reader task, concept ownership across siblings, repetition and unnecessary scaffolds removed, unsupported assurances corrected, and useful understanding preserved. Link or relocate necessary facts rather than deleting them for length. Removing a page or changing its purpose requires human approval; identify each unsupported claim and its narrow correction instead.

### 8. Run style lint and the compression contract check
Run `python3 .agents/skills/style_lint/style_lint.py --changed` on the drafted file to catch formatting and terminology issues before presenting to the user.

Then run the mechanical compression check on each new or materially expanded page:

```bash
python3 .agents/skills/doc_quality_policy/check_compression_contract.py PATH_TO_PAGE --content-type CONTENT_TYPE
```

Use `quickstart` or `feature-doc` when those types apply (budgets ~600 and <=1500 words). For other types, still run a deletion-only "Cut again" pass even though the script has no fixed budget. If the check fails, cut padding or move detail to a linked page before opening the PR — do not ship an over-budget page and hope review catches it. A justified overage belongs in the PR body's documentation-risk rationale, not as a silent skip of the check.

If this skill is running as a cloud agent producing an agent-authored PR, capture a violation summary for the self-improvement loop **after the PR is created**:

1. Re-run with `--output /tmp/style_lint_out.json` to get machine-readable output.
2. Aggregate the `issues` array by `check` field to get violation counts per check name.
3. Include the following structured marker in your **text response** (write it as part of your agent message, not via a shell `echo` command). This ensures it appears as a `TextContentBlock` in the conversation, where `oz run get --conversation` can reliably retrieve it:
   ```
   [SIGNAL:style-lint] {"date":"YYYY-MM-DD","pr":"NNN","branch":"BRANCH_NAME","authored_by":"agent","skill_used":"SKILL_NAME","files_scanned":N,"violations":{"check_name":count}}
   ```

The `improve-drafting-skills` outer loop reads this signal from the conversation via `oz run get --conversation`, scanning assistant `TextContentBlock` messages for the marker. No git operations are required.

Skip steps 1–3 in local/interactive sessions.

### 9. Review against checklist
Before presenting the draft, verify against the quality checklist in `AGENTS.md`:
- [ ] The change passed `.agents/references/docs-worthiness-criteria.md`, and the verdict names a gate plus concrete evidence
- [ ] A content design plan exists with every field filled in, and the draft matches the content type it chose
- [ ] The outcome is the lightest correct one — an existing page was updated unless a new page is genuinely justified
- [ ] Frontmatter description is a standalone search summary (benefit + keywords; not "This page describes..." and not a restatement of the title)
- [ ] Content follows the structure for its content type
- [ ] The heading and opening reveal the answer, decision, or first action; section order follows reader chronology (requirements → setup → usage → advanced → troubleshooting)
- [ ] Error messages and failure modes live in Troubleshooting, not woven through the main flow
- [ ] Callouts are sparse (usually 0–2 per page), never consecutive, and not used as a substitute for body prose
- [ ] Prose passes the tone rules: no marketing buzzwords, no meta-openers ("This page covers..."), no restated cause-and-effect or recap lines, and it reads naturally aloud (AGENTS.md → Voice & tone)
- [ ] Internal architecture (orchestrators, control planes, lifecycle states) appears only where the reader can act on it, and relocated detail landed on a maintainer-facing surface instead of being deleted
- [ ] The final edit removed unnecessary detail and checked the revised passage for missing actors, actions, decisive context, and expected results (AGENTS.md → Voice & tone → Cut again)
- [ ] New product terms were defined in plain language; examples resolve an uncertainty rather than repeat nearby prose, commands, or procedures
- [ ] `check_compression_contract.py` was run for quickstart/feature-doc pages (or Cut again covered other types); over-budget pages were cut or justified in the PR body
- [ ] Terminology matches the glossary (`.agents/references/terminology.md`)
- [ ] "Warp Factories" is plural for the platform and individual "factory" references are lowercase (no bare mid-sentence "Factory" or singular "Warp Factory")
- [ ] Headers use sentence case (with proper feature name capitalization)
- [ ] Headers name a specific topic (not bare Overview / More details / Other)
- [ ] Feature lists use `*` markers with bold term + hyphen + explanation format; closing link lists follow the link-first format in AGENTS.md → Closing section
- [ ] Cross-references are included, and the page ends with `## Next steps` (quickstart or tutorial) or `## Related pages` (every other type)
- [ ] Every bracketed template instruction has been deleted, including the `[BEFORE PUBLISHING: ...]` note
- [ ] The title is in frontmatter and there is no H1 in the body
- [ ] Link text names the destination topic (not "here" / "this page" / raw URLs)
- [ ] The first Settings path, CLI command, or URL on the page names the app or tool
- [ ] Non-clickable field labels use quotation marks; only interactive controls and chosen options are bold
- [ ] Prerequisites precede dependent steps; conditions needed to decide whether, when, or by whom to act precede the action without repeating established context
- [ ] Each instruction has its own sentence; separate purposes, conditions, or locations are not bundled
- [ ] Reader actions, automatic behavior, and other people's responsibilities are clear; pronouns have one meaning
- [ ] Each decision explains which option applies, where to act, and any consequence
- [ ] Sentence order follows [Separate instructions and clarify their order](../../../AGENTS.md#separate-instructions-and-clarify-their-order), not a fixed pattern that repeats context or reorders clear explanations
- [ ] Key steps include expected results or verification actions; examples and results match available authoritative sources
- [ ] Procedures are scannable: dense sections are split into numbered steps, short bullets, or concise subsections
- [ ] UI surfaces and product terms use canonical names from `.agents/references/terminology.md`
- [ ] UI labels, CLI flags, permission defaults, and eligibility claims were verified against source or the live product — anything unverified is marked inline and reported per step 9.5
- [ ] The draft emphasizes durable behavior over ephemeral UI chrome (glyphs, pure styling, layout minutiae)
- [ ] Preview-only, platform-limited, or interactive-only capabilities are labeled as such
- [ ] Integrations and team features state admin requirements and who gets access after install
- [ ] Product names with a corresponding entry in `src/data/vars.ts` use the variable syntax (`{VARS.KEY}` in prose, `{{TOKEN}}` in frontmatter) — not hardcoded strings
- [ ] If AEO-driven, the draft follows the AEO brief, uses source vocabulary naturally, and avoids duplicative or junk-drawer coverage
- [ ] Images have descriptive alt text, UI screenshots use `<figure style={{ maxWidth: '...' }}>` with a standard width (`300px`, `350px`, `375px`, `563px`, or `736px`), and images are used only where the UI is hard to describe in prose
- [ ] Visual UI surfaces that are hard to reconstruct from prose include a screenshot (or an explicit note that no screenshot is available yet)
- [ ] Orientation video or wide screenshot sits near the top when the page has one; no two `VideoEmbed`s are back to back
- [ ] Every `VideoEmbed` includes a specific `title` prop describing the workflow or feature shown

Complete the [Content review process](../../../AGENTS.md#content-review-process) for both new drafts and revisions, including the final repetition pass. Preserve details that change the reader's actions.

### 9.5. Report unverified claims

Inline `{/* VERIFY: ... */}` markers alone are skippable: a reviewer who skims the rendered page or the diff will miss them. Surface the full list where the human cannot miss it.

- **Agent-authored PRs** - Add an `## Unverified claims` section to the PR description. Include one bullet per claim with the claim itself, the file and section where it appears, and what would confirm it (for example, "check `TuiArgs` in `warp-internal`"). Include the section even when the list is empty, with the single line `None — all UI labels, flags, defaults, and eligibility claims were verified against source.` Never drop the section.
- **Local or interactive sessions** - List the same claims in your response to the user, before they review the draft.

A reviewer must be able to see every unconfirmed claim without opening the diff.

### 9.6. Classify documentation risk and apply the marker

Follow the shared v1 agent-doc quality contract in
`.agents/references/doc-quality-policy.md`. Walk the low-risk allowlist there
— a newly-drafted or materially-changed feature page is
`engineering-review-required` by default, and so is any unresolved `VERIFY`
marker from step 6/9.5. Build the `## Documentation risk` PR-body section and
apply the `warpy-factory` label via `create_pr`'s "Documentation risk"
subsection before requesting review.

### 10. Update navigation and redirects
If this is a new page, remind the user to:
- Add it to the relevant section in `src/sidebar.ts`.

If this page replaces, renames, or moves an existing page, remind the user to add a redirect to the `redirects` array in `vercel.json` at the repo root:

```json
{
  "source": "/old/path",
  "destination": "/new/path/",
  "statusCode": 308
}
```

All redirects live in that one file, including redirects between top-level sections — there is no separate per-section redirect file and no UI for managing them. Include the trailing slash on `destination` to match the existing entries.

Always check the current list of redirects before adding a new one to avoid duplicates.

### 11. Validate reader journeys

After drafting, updating navigation, and running mechanical checks, run
`.agents/skills/validate_docs_usability/SKILL.md` before presenting substantive
content as ready for review. Use the audience and scenarios from the content
design plan. Follow `.agents/references/docs-usability-validation.md` for
scope, readiness, and evidence limits, including the browser fallback.

Include the `## Usability validation` record in the interactive handoff and
carry it into the PR body through `create_pr`. If a draft PR is needed to
obtain a preview, record validation as pending until the walkthrough is done.
After fixes, retest the same affected questions and connected journeys.

## Output

Write the draft to its chosen path under `src/content/docs/`. Present the editorial verdict, unverified claims, and usability validation record for review.
