# Table of Contents
- [Warp Documentation Style Guide](#warp-documentation-style-guide)
- [Warp Docs Repository Guide](#warp-docs-repository-guide)

# Warp Documentation Style Guide

This guide establishes standards for writing and revising Warp documentation. It covers voice, formatting, content types, and terminology. Keep the full writing rules here. Skills and templates must state the actions needed for their tasks and link here for additional detail. Document product behavior in the relevant product documentation, not in general writing rules.

## Compliance claims

Before writing, reviewing, or answering from docs, apply [the compliance claims policy](.agents/references/compliance-claims-policy.md). Warp is not HIPAA compliant; omit HIPAA from customer-facing content and never imply support for HIPAA-regulated workloads or a HIPAA business associate agreement. Other compliance claims require a current Warp Security or Legal-approved source for the exact claim and scope. Omit unsupported claims and flag them in the internal handoff or PR evidence.

## Writing style

### Voice & tone
- **Professional yet approachable**: Write with authority but remain accessible to developers of all skill levels
- **Direct and action-oriented**: Lead with what users can accomplish, not just what features exist
- **User-focused**: Use second person ("you") and active voice
- **Confident without jargon**: Explain technical concepts clearly without oversimplifying
- **Plain over polished**: Prefer the short word and the declarative sentence. A page should read like a capable colleague explaining something, not like a spec or a launch post.
- **State instructions explicitly**: Name the action, where to perform it, and the result to check. Do not expect readers to infer a required action from an example, a section name, or a phrase such as "apply best practices." Follow this rule in documentation, skills, templates, and writing guidelines. Link to background information without using the link as a substitute for the instruction.

Our reference points are the GitHub and Vercel docs: short declarative sentences, concrete examples, restrained formatting, and no selling.

Apply `.agents/rules/warp-positioning.md` for framing and `.agents/references/terminology.md` for names. Use `.agents/references/writing-examples.md` for examples of how to apply the writing rules.

#### Reader goals, control, and evidence

Start with the problem or decision the reader faces, then explain the action and its consequence. For configurable workflows, name what the reader controls and how they can check the result. A feature list or a source-code description cannot establish who needs a page.

Connect measurement to a decision: establish a baseline, compare a configuration on comparable work, then decide whether to keep the change. Do not equate automation or token consumption with useful output.

When features sound similar, explain the decision the reader faces and when to use each option. Name what they want to change and where to change it. Explain consequences where they make the choice, not only later in the procedure. Repeatability alone does not distinguish shared infrastructure from standalone automation. Shared configuration can support different workflows; do not imply that every input follows an identical sequence.

Use a concrete example to explain the mechanism, not an adjective to imply a benefit. Keep limitations beside the choice they affect. A polished sentence with an unsupported claim still needs correction.

Borrow directness and explicit reasoning from the reference writing, not an author's identity or personal experiences. Procedures use second-person instructions; references give precise lookup information. Neither needs a founder's anecdote, a slogan, or every positioning pillar.

#### Define, show, link
Introduce a concept in one to three plain sentences. Use a concrete example when it resolves uncertainty about an option, a value to enter, or what happens next, then link out for depth. An existing command, configuration, or procedure can serve as the example; do not add a paragraph that repeats it. Keep the details needed to explain the distinction, not every possible variation. Verify the example against the documented behavior.
- ✅ "A workflow is an automated process that runs one or more jobs. For example, a workflow can label new issues automatically. For more information, see [Writing workflows](...)."
- ❌ "Before diving into the components, it helps to align on a few terms:" followed by a glossary of everything the page explains later anyway.

#### Document the user-visible model, not our architecture
Describe what the reader sees and does. Internal components get at most one sentence, and only when the reader can act on them. GitHub Actions runs on an orchestrator and a control plane; its docs never mention either. They describe workflows, events, jobs, and runners, because those are what users touch.
- ✅ "Warp tracks every run. Check its status from the CLI, the API, or the dashboard."
- ❌ "The orchestration layer runs on Warp's servers (cloud control plane), creates tasks when triggers fire, and tracks lifecycle state (created → running → completed/failed)."

Apply a reader-value test to technical detail: does it help someone choose, configure, verify, diagnose, or understand a charge or security boundary? Credential storage and request transit can inform a security decision; backend assembly steps, billing constants, internal feature flags, and implementation provenance usually don't. Keep verification evidence in the PR rather than narrating it in public prose.

#### Order from intent to technical detail

When readers need exact fields, IDs, or runtime labels, order the explanation from intent to implementation:

* **Intent** - Start with what the developer wants to accomplish.
* **Action** - Explain what to do with plain-language concepts.
* **Technical detail** - Add the exact field, identifier, or label after the action is clear.

Explain an identifier by what it lets the reader select or load, not by its storage or schema name. Include a literal product or runtime label only when the reader needs it to find a value, and introduce it after the plain-language concept.

Before listing fields or example values:

* **State the task** - Say what the reader is configuring. A name alone does not explain the purpose.
* **Explain the selections** - Say what each selected agent, environment, or credential is used for. Do not give only its example name.
* **Give the action and location** - Name the field, menu, command, or file the reader changes, then give the value.

For example, write "Create an automation that checks broken documentation links. In the 'Name' field, enter `Weekly link check`," not only "Enter `Weekly link check` in the 'Name' field."

This is the voice-level version of "Don't over-specify counts or internals that will drift" (see General guidance): internals aren't just a staleness risk, they're noise between the reader and the task.

When a page carries real information in the wrong register (provenance, pinned versions, maintainer process), relocate it to the surface whose audience needs it: a reference page, a script docstring, a code comment. Leave a pointer if the reader might follow the thread. Cutting for tone must not lose facts; it changes where they live.

#### Every sentence earns its place
Keep a sentence if it helps the reader understand, decide, act, or verify. Cut introductions that repeat the heading, sentences that narrate the page, and summaries that merely restate the previous paragraph. Preserve prerequisites, exceptions, and consequences that change what the reader should do.
- **No meta-openers** - Never open with "This page covers/explains/walks through...". The title and description already frame the page; state the thing itself.
  - ✅ "Run agents directly in your GitHub Actions workflows using `oz-agent-action`."
  - ❌ "This page covers how the integration works, how to set it up, and common automation patterns for development teams."
- **No restated cause-and-effect** - Don't follow a fact with a sentence explaining why that fact is good.
  - ✅ "The container is destroyed after each run, so every run starts clean."
  - ❌ "The container is destroyed after each run. This process ensures every run starts from the same baseline, making results reproducible and debugging straightforward."
- **No recap lines** - Don't end a section by summarizing it ("In practice: triggers create tasks; tasks produce outputs.").
- **Say it once** - Don't repeat a caveat or definition across multiple sections of the same page. Put it where it matters most. The same goes for sibling pages: boilerplate like validation steps or shared prerequisites lives once on the parent or reference page, linked from the rest.
  - ✅ State a plan-tier requirement once in a `:::note` near the top of the section, then let a later procedure that depends on it link back rather than restating it.
  - ❌ Repeating the same "requires a Build plan or higher" caveat both in a section-level note and again inside a numbered step further down the page.

#### Words to avoid
These words are the strongest tell of an AI-generated draft and rarely add meaning. Replace them with the specific fact they're hiding, or delete them.
- **Marketing adjectives** - seamless(ly), powerful, robust, comprehensive, effortless, cutting-edge, game-changing, supercharged
- **Inflated verbs** - leverage (→ use), streamline (→ remove steps), empower (→ let), unlock (→ name the capability, or delete), delve into (→ cover), elevate, harness
- **Filler frames** - "designed to", "ensures that", "allows you to", "it's important to note", "it's worth noting", "in order to" (→ to)
- **Abstract dramatics** - landscape, realm, journey, tapestry, testament to

**Examples:**
- ✅ "The agent runs in your CI pipeline. It can review code, triage issues, and fix failing checks."
- ❌ "The agent integrates seamlessly into your CI pipeline, automating tasks like code review, issue triage, bug fixing, and maintenance."

If the claim is true, the reader notices without the adjective. If it isn't, the adjective won't save it.

#### Structural patterns to avoid
AI-drafted pages share a rhythm. Break it.
- **Rule-of-three padding** - Triplets of adjectives or clauses used for cadence rather than information ("scalable, autonomous, and auditable"). Keep the items that carry weight and cut the rest.
- **Rhetorical question openers** - Don't open a section with a question you immediately answer. Use a descriptive header and a declarative first sentence.
- **Hedging stacks** - Chains of "typically", "often", "generally", "where supported", and "as applicable" read as evasive. State what happens, then note the exception if there is one.
- **Bold-everything** - Bolding several phrases per paragraph kills emphasis. Reserve bold for UI elements and lead terms of list items (see Emphasis).
- **Bullets as a substitute for prose** - Bullets are for short, parallel, scannable items. If every bullet is a full paragraph, or the bullets tell a story in order, write prose. Connect a cause to its remedies, then explain the exception separately. A balance-exhaustion answer needs recovery options, not an unrelated token-limit caveat.
- **Slashed shorthand** - Write "mentions and assignments", not "mention/assignment", and "4 vCPU / 8 GB", not "4/8". Slashed pairs and bare number pairs read as notes, not prose.
- **Callout spam** - Callouts follow the same restraint: never consecutive, at most one per section (see Callouts and hints).

#### Keep the author out of it
The reader came for the product, not the writer's presence in the page.
- **No self-commentary** - Don't narrate authorial intent: "deliberately unremarkable", "each prompt is worth reading", "that is the point of this example". State the fact and let it stand.
- **State rules calmly, once** - Defensive phrasing ("Do not describe or imply otherwise", "CI green is not the bar") argues with an imagined reader. Write the rule once, plainly, and give a reason only when the reason changes what the reader does.
- **Describe the present** - Write how the product works now. Renames and history belong in time-boxed transition notes or the changelog, not woven through pages ("the built-in harness is the Warp Agent harness", not "Oz is retired product language").

#### The read-aloud test
Read the paragraph aloud. If it doesn't sound like something you'd say to a colleague, rewrite it plainly. This catches over-explained cause-and-effect, hedging, and repeated rhetorical patterns faster than any checklist. After changing a sentence, reread the whole paragraph and the steps before and after it. Check that the task is still named, pronouns refer to the right things, required actions are still in order, and no explanation is repeated unnecessarily.

#### Cut again
A plain-language rewrite still under-cuts on the first pass. Follow it with a deletion-only pass that removes:
- Framing lines that describe the docs instead of the product ("Each example demonstrates one concept").
- Explanations of command output that the command already prints, or that a linked page already owns.
- Recaps and comparison sections that restate what the reader just read.
- Justifications for rules and defaults that don't change what the reader does.

Then tighten what remains by combining related actions or narrowing an example. Check both excess and omission: what can disappear without changing what the reader understands, decides, does, or verifies, and what would become unclear after the cut? Preserve the actor, required action, decisive context, and expected result where the reader needs them. A missing prerequisite may need an added sentence; an explicit action need not become a separate numbered step. Apply the [reader-understanding test](#reader-understanding-test). Brevity removes unnecessary material, not necessary teaching.

### Language guidelines
- Use consistent terminology throughout (see [Terminology standards](#terminology-standards) and the full glossary in `.agents/references/terminology.md`)
- Prefer simple, direct product language. Write "agents" instead of "agent roster" unless the specialized term communicates a necessary distinction.
- Em dashes are acceptable for occasional variation in narrative/conceptual text, but use sparingly
- Never use em dashes in procedural or instructional text

#### Active vs. passive voice
Use active voice whenever possible. Name who does what: distinguish the reader's actions, automatic product behavior, and another person's responsibilities. Use the exact interface names readers see.
- ✅ "Warp indexes your codebase to help agents understand your code."
- ❌ "Your codebase is indexed by Warp to help agents understand your code."

Passive voice is acceptable when the action's recipient is more important than the agent, or when the agent is unknown or irrelevant:
- ✅ "A critical security vulnerability was discovered in the authentication module." (emphasis on the vulnerability, not who found it)
- ✅ "The environment is destroyed after the run completes." (the system does this automatically; no human agent)

#### Ambiguous verbs
When a task is required, use clear, direct verbs. Avoid ambiguous modal verbs like "may," "might," "should," "could," "would," and "can" — these can be interpreted as either a command or a suggestion.
- ✅ "Use `oz agent run` to start a local agent." (required action)
- ✅ "You can optionally specify an Agent Profile." (clearly marked as optional)
- ❌ "You can use `oz agent run` to start a local agent." (is this required or optional?)
- ❌ "You should configure an environment before running cloud agents." (must I, or is it just a suggestion?)

#### Vague nouns and pronouns
If a pronoun could refer to more than one person, feature, or object, repeat the specific name.
- ✅ "After you merge your pull request, you can delete the branch."
- ❌ "After you merge your pull request, you can delete it." (delete the PR or the branch?)

#### Separate instructions and clarify their order
Give each instruction its own sentence. Split sentences that bundle actions with different purposes, conditions, or locations. Do not use a semicolon to pair separate instructions. Keep closely related details together when they describe one action.

Order instructions by what the reader needs to know first. State a condition before the action when it determines whether, when, or by whom the action should be performed. Put procedure-wide requirements in prerequisites. Don't repeat conditions already established by the heading or prerequisites.

When readers are choosing where to make a change, name the goal before its destination. Within an established procedure, give the location and action directly. Keep qualifications beside the statements they limit. In behavior explanations, a qualification can follow the main statement when the meaning is clear. Don't rewrite clear sentences solely to enforce a preferred order.
- ✅ "To change a page's wording, edit its Markdown file. To change its position in navigation, edit `src/sidebar.ts`."
- ❌ "Change a page's wording in its Markdown file; use `src/sidebar.ts` to change its position in navigation."

#### Stacked modifiers
Avoid strings of nouns that create ambiguity. Use prepositions to clarify relationships.
- ✅ "Default permissions for cloud agents"
- ❌ "Cloud agent default permission settings"

#### Nominalizations
Avoid turning verbs into nouns. Use the verb form for clearer, shorter sentences.
- ✅ "After the run completes, the container is destroyed."
- ❌ "After the completion of the run, the container undergoes destruction."

#### Invisible plurals
Avoid words that are ambiguous between singular and plural.
- ✅ "After the file is retrieved, select where to save it."
- ❌ "After file retrieval, select where to save it." (one file or many?)

### Punctuation and mechanics
- **Serial comma**: Always use it. "Environments, integrations, and schedules" — not "Environments, integrations and schedules."
- **Contractions**: Allowed and encouraged to match our approachable tone. Use "you're," "don't," "it's," "can't." Exception: avoid contractions in error messages or formal warnings.
- **Tense**: Use present tense to describe how things work ("Warp indexes your codebase"). Use imperative for instructions ("Configure your environment").
- **Person**: Use second person ("you") for instructions. Avoid first person plural ("we") in procedural content. First person is acceptable in conceptual or narrative text when referring to Warp as a company ("We designed the Automation Platform to...").

#### Semicolons
Prefer separate sentences. Use a semicolon only when both clauses are complete sentences and their connection is immediately clear, such as a direct, parallel contrast. Sharing a topic is not enough. If readers must infer a change in scope, a sequence, or a cause, state that relationship explicitly. Do not use a semicolon to compress separate instructions (see [Separate instructions and clarify their order](#separate-instructions-and-clarify-their-order)).

- Acceptable: "The local test passed; the CI test failed." Both clauses report contrasting results for the same check. Separate sentences are also acceptable.
- Avoid: "A plan change does not restart the original expiration; new purchases use the current plan's price."
  - Prefer: "A plan change does not restart the original expiration. New purchases use the current plan's price."
  - The first statement concerns existing usage and its expiration. The second switches to pricing for new purchases, so give it a separate sentence.
- Avoid: "Where a purchase premium applies, it increases the amount you pay for usage; it does not change the metered inference or compute rate."
  - Prefer: "Where a purchase premium applies, it increases the amount you pay for usage. It does not change the metered inference or compute rate."
  - The billing distinction needs a clear pause. Related clauses do not require a semicolon when separate sentences are easier to read.

The billing before-and-after examples reflect requester feedback on PR #1182. They illustrate clarity preferences, not grammatical errors or a blanket ban on semicolons.

### Inclusive language
- Use gender-neutral pronouns ("they/them") for unknown users
- Avoid ableist language ("simple," "easy," "just" — these dismiss the reader's experience)
- Avoid culturally specific idioms or slang that may not translate across regions
- Describe UI elements by name and function, not by appearance alone (supports screen readers and non-visual contexts)

### Writing for accessibility and agents

These practices serve both human accessibility needs and AI agent consumption (AEO — Answer Engine Optimization).

**Accessibility:**
- Include captions or a brief text summary for video embeds so content is accessible without playing the video
- Don't rely on color alone to convey meaning (e.g., "the green status badge"). Always pair color with a text label (e.g., "the **Active** status badge")
- Use header rows in tables. Keep tables simple — avoid deeply nested structures
- Many rules in this guide (active voice, short sentences, plain language, descriptive links, alt text) also serve non-native English speakers and screen reader users

**Writing for agents (AEO):**
- **Descriptive headers**: Use specific, parseable headers ("Configuring environments") not vague ones ("Getting set up"). Agents use headers as semantic signals to extract answers.
- **Explicit context**: Don't assume the reader arrived from a parent page. State what a thing is before explaining how to use it. Name the relevant product in the opening and description so a reader who sees either without the navigation knows which product it describes. Do not repeat the product name in every heading or add topics only to include search keywords.
- **Frontmatter descriptions**: Agents and search engines use the `description` field to determine relevance before reading the full page. Write descriptions as standalone summaries.
- **Consistent terminology**: Agents struggle when the same concept has multiple names. Use the glossary terms consistently.
- **Machine-parseable patterns**: Consistent list formats, code block labeling, and parameter tables help agents extract structured information. The templates in `.agents/templates/` enforce this.

## Content structure

These structural rules apply to all pages regardless of content type. For type-specific page structures, see the templates in `.agents/templates/`.

### Frontmatter
Every page must include YAML frontmatter with a `description` field.

```yaml
---
description: >-
  One to two sentences, 50-160 characters, stating what the reader gets from this page.
---
```

The `description` field is the meta description in search results and the snippet AI engines read before deciding whether to cite the page. Write it as a standalone summary for someone who has never seen the page.
- ✅ `description: Environments give cloud agents the same toolchain and setup on every run, no matter what triggers them.`
- ❌ `description: This page describes environments.`

#### Description rules
These apply to every page, regardless of content type.
- **One to two sentences, 50-160 characters.** Search engines truncate past roughly 160. Prefer one sentence when it earns its length; use a second only when both stay within budget and add real clarity, not padding.
- **Cut filler openers.** "Learn about," "This page covers," "A guide to," and "Documentation for" spend characters without adding meaning. Start with the verb or the subject instead.
- **Describe what the reader gets, not what the page is.** "This page explains X" is always weaker than explaining X.
- **Lead with the primary keyword** when it reads naturally, ideally within the first few words.
- **Match the page's actual scope.** A description that promises more than the page delivers reads as a bait-and-switch in search results.

#### Descriptions by content type
Every description answers "what will I get from this page?" The shape of that answer depends on the type.
- **Conceptual** - Say what the thing is and why it matters. Start with the subject.
  - ✅ `Environments give cloud agents the same toolchain and setup on every run, no matter what triggers them.`
  - ❌ `Learn about environments and why they are useful.`
- **Procedural** - Say what task the reader will complete. Start with an imperative verb.
  - ✅ `Connect Slack to the Automation Platform so mentions and channel messages can trigger cloud agent runs.`
  - ❌ `This page explains the Slack integration setup process.`
- **Quickstart** - Say what the reader ends up with. Include a supported time estimate when available; omit it when unverified. Start with an imperative verb.
  - ✅ `Install the Warp Agent CLI, log in, and run your first agent conversation in about five minutes.`
  - ❌ `Get started with the Warp Agent CLI.`
- **Reference** - Say what the reader can look up. Name the artifacts rather than the genre.
  - ✅ `Look up Warp Agent CLI flags, environment variables, slash commands, and keyboard shortcuts.`
  - ❌ `Reference documentation for the Warp Agent CLI.`
- **Troubleshooting** - Name the symptoms covered, not the act of troubleshooting.
  - ✅ `Fix sign-in failures, failed conversation resumes, and update problems in the Warp Agent CLI.`
  - ❌ `Troubleshooting information for common problems.`
- **FAQ** - Name the topic area the questions cover.
  - ✅ `Answers to common questions about cloud agent billing, credits, and plan limits.`
  - ❌ `Frequently asked questions.`
- **Feature documentation** - Say what the feature does and its primary benefit.
  - ✅ `Control what the agent can do with permission cards, auto-approve, and execution profiles.`
  - ❌ `Documentation for permissions and profiles.`
- **Guide** - Say what the reader will build or accomplish, using the non-branded phrasing they would search for.
  - ✅ `Set up Claude Code and run your first agentic coding session from the terminal.`
  - ❌ `A guide to using Claude Code with Warp.`

### Headers
- Use sentence case for all headers (not title case)
- Proper feature names retain their standard capitalization in headings (e.g., "Admin Panel", "Agent Mode", "Command Palette", "Codebase Context", "Warp Drive"). Sentence case applies to the rest of the heading.
  - ✅ `## Accessing the Admin Panel`
  - ✅ `## Admin Panel sections`
  - ❌ `## Accessing the admin panel` ("Admin Panel" is a proper feature name)
- H1 for page titles only
- H2 for major sections
- H3 for subsections
- Avoid going deeper than H4

### File and URL naming
File names become URL slugs in Astro Starlight. Use lowercase, hyphens, and descriptive names that include key terms.
- ✅ `environments.md` → `/environments`
- ✅ `agent-profiles-permissions.md` → `/agent-profiles-permissions`
- ❌ `setup-guide-v2.md`, `new-page.md`, `doc1.md`

Clean, descriptive URLs rank better in search and are more shareable.

### Page length and scannability
- Aim for scannable pages. Use clear section headers, short paragraphs (2-4 sentences), and bulleted lists.
- **Cut first, split only if it's still long.** A page over ~1500 words is usually carrying framing, restated cause-and-effect, or boilerplate a parent page already owns — run the deletion-only "Cut again" pass (see Voice & tone → Cut again) before reaching for sub-pages or anchor links. Splitting a bloated page produces two bloated pages; only split once the content itself, not the padding, still doesn't fit on one page.
- Avoid thin pages with only a sentence or two — consolidate with related content instead. When two pages cover nearly the same topic, merge them.

### Opening paragraphs
Put the answer, decision, or first action near the top so readers do not need the whole page to find it. In a how-to, state what the reader will accomplish and give the prerequisites needed to begin. In reference material, lead with the definition or behavior the reader came to look up. In a feature overview, state what the feature does and its primary benefit. Add background where it helps readers understand what follows.
- ✅ "Environments ensure your cloud agents run with the same toolchain and setup every time, regardless of where they're triggered from."
- ❌ "This page explains environments."

Search engines and AI agents give extra weight to the first paragraph. Lead with the key terms and the user benefit.

## Formatting standards

### Lists
- Use bulleted lists for features, benefits, or non-sequential items
- Use numbered lists for procedures where order matters, in the order readers perform the actions
- End each numbered step in a procedure with a period
- Bold the key term or feature name at the start of each feature-list item, except agent names and non-clickable UI field labels
- Follow the bold term with a dash and explanation
- Closing link lists start with the link, not a bold term. See [Closing section](#closing-section) for their format.

Example:
```markdown
* **Codebase Context** - Warp indexes your Git-tracked codebase to help agents understand your code
* **Code Review** - Review, edit, and manage Git diffs in real time
```

### Emphasis
Use formatting consistently to distinguish different types of content:
- **Bold** — clickable UI controls and feature-list lead terms; not agent names or non-clickable field labels
- *Italic* — introducing a new term inline (not a feature name), titles of external works
- `Backticks` — code, commands, file paths, keyboard keys, config values, CLI flags
- Underline — avoid (poor web accessibility, looks like a link)

Do not bold agent names in explanatory prose or list lead terms. Write "the foreman routes the request" or "foreman - Routes requests," not a bold role name. Use lowercase for generic agents and default roles; proper feature names keep their capitalization. Exact UI strings, configured names, and code identifiers retain their literal spelling.

Use quotation marks for a non-clickable UI field label, such as "Foreman name." Bold identifies an actual clickable UI control, not a label merely because it appears on screen. Keep the bold feature-list lead terms defined above; they do not make an agent name or field label an exception.

### Code examples
- Always specify the language identifier for syntax highlighting (`bash`, `yaml`, `json`, etc.)
- For terminal commands: use `bash` language. Include `$` prompt only if showing output alongside the command.
- For file contents: use the appropriate language and add a title on the fence, e.g., ` ```yaml title="config.yaml" `
- For placeholder values in commands, use ALL_CAPS: `export WARP_API_KEY=YOUR_API_KEY`
- Use angle brackets in syntax descriptions: `oz agent run <agent-name>`
- Always explain what a placeholder represents
- Include context about what the code does
- Provide both simple examples and real-world scenarios
- Use sample data that readers can understand. If a test needs a prepared file, record, or other test input, explain what it contains and where to get or create it. Do not give an internal test code without explaining it. Require test credentials only when the documented test needs authentication.

### Images and media
- Always include descriptive alt text (describe what the image shows, not just "screenshot")
  - ✅ `alt="Creating a new environment in the Oz Web App"`
  - ❌ `alt="screenshot"` or `alt=""`
- Use `<figure>` with `<figcaption>` for images that need captions
- Prefer GIFs for short interactions (under ~15 seconds). Use video embeds for longer demos.
- File naming: lowercase, hyphens, descriptive (`agent-mode-code-diff.png`, not `Screenshot 2026-03-15.png`)
- Store PNGs in `src/assets/<section>/` (Astro optimizes them) and GIFs in `public/assets/<section>/` (to bypass optimization). See the "Assets" section below for the full convention.

#### Screenshot placement guidelines
Use screenshots to clarify product surfaces, configuration points, or visual states that are hard to understand from prose alone. Don't add screenshots for every step in a straightforward procedure.

**Good screenshot placements:**
- **After the concept or behavior is introduced** — Place the screenshot immediately after the paragraph that explains the UI or state it shows.
- **Near configuration instructions** — Show settings panels, side panes, or menus where users make choices.
- **Near status or result explanations** — Show outputs, references, badges, progress indicators, or completion states that help users recognize success.
- **At the start of visual feature pages** — Use a broad orientation screenshot early when the page explains a new surface or layout.

**Avoid:**
- Repeating the same surface in multiple screenshots unless each image shows a meaningfully different state.
- Screenshots that duplicate obvious text instructions without adding visual context.
- Screenshots that include sensitive workspace data, private repo names, tokens, customer data, or personal information.
- Images with stale UI labels, hidden feature flags, or unfinished internal-only surfaces.

#### Screenshot sizing standards
Use consistent screenshot widths so docs pages feel visually balanced. Crop unnecessary empty space before resizing, then choose the closest standard size.

**Standard widths:**
- **Full content width: 736px** — Use for wide screenshots whose content cannot be cropped narrower without clipping, such as full-width terminal strips, wide status bars, and wide tables. `736px` equals the content column (`46rem`, set on `.main-pane .sl-container` in `src/styles/custom.css`), so it renders the same as omitting `maxWidth`. Set it explicitly anyway: it records that the width is deliberate rather than forgotten, and the style lint treats a missing width as an error. Reach for this tier only when a narrower size would make text illegible.
- **Large screenshots: 563px** — The default for full-window, full-pane, or broad product-surface screenshots where the surrounding layout matters. This was the usual width in legacy GitBook screenshots. Prefer this over `736px` unless the content genuinely needs the extra room.
- **Medium screenshots: ~375px** — Use for narrow UI surfaces such as popovers, command menus, side panes, dropdowns, and focused interaction flows. This is the preferred constrained size for most small Warp UI screenshots.
- **Small screenshots: ~300-350px** — Use for tightly cropped controls, chips, buttons, tooltips, and small menus. Use a smaller width only when the UI remains legible and the crop is intentionally compact.

**Rules:**
- **Avoid arbitrary widths** — Choose the nearest standard size instead of one-off values. If a screenshot needs a different size, the reason should be clear from the UI being shown.
- **Keep sequences consistent** — Screenshots in the same section or step sequence should use the same width unless they show meaningfully different UI surfaces.
- **Preserve legibility** — Text in the screenshot must remain readable at the chosen size on the docs page. This rule outranks the preference for a smaller tier: if text is unreadable at `563px`, move up to `736px` rather than shipping an illegible image.
- **Crop before widening** — Widening is the last resort. First crop out empty space and anything that is not the subject, and re-capture at a narrower terminal or window size if you can. Only step up a tier when the content itself sets the floor, as with a status bar that clips instead of reflowing.
- **Prefer the default figure size for large screenshots** — Only constrain width below `563px` when the screenshot is a narrow UI element that looks oversized at full content width.

#### Image caption guidelines
Captions orient the reader — they identify what the image shows so the reader knows where to look. They are not a place for instructions, marketing language, or exhaustive descriptions.

**Rules:**
- **Orient, don't instruct** — describe what is shown, not what to do. Procedural steps belong in the body text.
- **Write complete sentences** — every caption should read as a standalone sentence, not a fragment or label. A reader should understand what the image shows without looking at it.
- **Keep it short** — aim for 10 words or fewer. Never exceed ~20 words.
- **No marketing language** — avoid "easily," "quickly," "powerful," "at a glance," or similar.
- **Don't repeat the prose** — if the paragraph above already describes the image, the caption should add context, not echo it.
- **Don't list everything visible** — name the subject, not every detail in the screenshot.
- **Sentence case, end with a period** — consistent with all other text in the docs.

**Examples:**
- ✅ `<figcaption>The Environments page in the Oz web app.</figcaption>`
- ✅ `<figcaption>Agent Profile settings.</figcaption>`
- ✅ `<figcaption>Codebase indexing settings.</figcaption>`
- ❌ `<figcaption>Codebase indexing settings in Warp. Easily track sync status and manage which folders are indexed for AI-powered context and suggestions.</figcaption>` (marketing language, too long)
- ❌ `<figcaption>Click the toast to jump to the agent's session.</figcaption>` (procedural — belongs in body text)
- ❌ `<figcaption>The input toolbelt, from left to right: model selector, voice input, image attachments, and conversation controls.</figcaption>` (exhaustive list)

### Links, embeds, and cross-references
- When link text uses a destination's full page title, match that title's wording and capitalization, even within a sentence. Descriptive link phrases follow normal sentence capitalization and don't need to reproduce the title.
- Use descriptive link text that explains what users will find. The anchor text should describe the destination or task, not the action of clicking.
  - ✅ "Learn more about [Codebase Context](...)" / "See [configuring environments](...)"
  - ❌ "Click [here](...)" / "See [this page](...)" / "Read [more](...)"
- Don't use raw URLs as link text. Name the destination so readers, search engines, and agents understand what the link points to.
  - ✅ "See the [Warp pricing page](https://www.warp.dev/pricing)"
  - ❌ "See [https://www.warp.dev/pricing](https://www.warp.dev/pricing)"
- Add context before a link when the anchor text alone doesn't explain why the reader should open it. The sentence should make the relationship between the current page and destination clear.
  - ✅ "To inspect completed runs, go to the [Runs page in the Oz web app](https://oz.warp.dev/runs)."
  - ❌ "Go to [Runs page](https://oz.warp.dev/runs)."
- Avoid redundant bold prefixes when the link text already contains the same context. Start with the link when the link is the complete item.
  - ✅ "* [Claude web search tool documentation](...)"
  - ❌ "* **Claude Web Search**: [Claude web search tool documentation](...)"
- Use articles before named destination pages when the sentence requires one.
  - ✅ "Go to the [Runs page in the Oz web app](...)."
  - ❌ "Go to [Runs page in the Oz web app](...)."
- Cross-reference related features prominently. Add internal links where they help the reader continue a workflow or understand a related concept, not as generic link lists added only for SEO.
- Link to external resources when they add value.
- Within an Astro Starlight space, use relative paths. For cross-space links, use absolute URLs (`https://docs.warp.dev/...`).
- Descriptive anchor text helps search engines understand page relationships. "Click here" provides no signal; "configuring environments" tells search engines what the linked page is about.
- Every `VideoEmbed` must include a specific `title` prop that describes the integration, workflow, feature, or task shown.
  - ✅ `<VideoEmbed url="..." title="Warp x GitHub Actions integration video" />`
  - ✅ `<VideoEmbed url="..." title="Codebase Context indexing settings demo" />`
  - ❌ `<VideoEmbed url="..." />`
  - ❌ `<VideoEmbed url="..." title="GitHub Actions video" />`
  - ❌ `<VideoEmbed url="..." title="Codebase Context video 1" />`

### Callouts and hints
Use Astro Starlight's hint syntax. Choose the style based on the type of information:

- `:::note` — supplemental context, tips, "good to know" information
- `:::caution` — caveats, limitations, things that could cause confusion or errors
- `:::danger` — destructive actions, irreversible operations, security implications
- `:::tip` — confirmation of expected outcomes, "you're on the right track"

```markdown
:::note
For informational context, tips, or additional details
:::

:::caution
For important caveats, limitations, or things to watch out for
:::
```

Use callouts sparingly:
- Normally use zero to two per page, never consecutive, and at most one per section. Justify a necessary exception in the PR body.
- Keep callouts to a sentence or two. Information that needs a list or several sentences belongs in the body under a header.
- A caveat that applies to one step belongs in that step's prose, not in a callout.

Callouts interrupt the reader. Each one spends attention the page can't get back.

### Placeholders and dynamic text
- Use ALL_CAPS for placeholder values in commands: `git clone REPO_URL`
- Use angle brackets in syntax descriptions: `oz agent run <agent-name>`
- Use ALL_CAPS for text that changes in the UI: Click **Add** USERNAME **to** REPONAME.
- Always explain what the placeholder represents near where it appears

### Keys and shortcuts
Keyboard keys and shortcuts use backticks. Use `+` as the separator between keys in a combo. Capitalize only the first letter of each key name (matching keyboard labels). Prefer macOS symbols (`⌘`, `⌥`, `⇧`, `⌃`) when targeting macOS users.
- Single keys: `Enter`, `Esc`, `Tab`, `Space`, `Backspace`, `Delete`
- Arrow keys: `↑`, `↓`, `←`, `→`
- Letter/number keys used as shortcuts: `R`, `E`
- Modifier combos (macOS symbols): `⌘+I`, `⌘+Shift++`
- Modifier combos (spelled out): `Ctrl+G`, `Ctrl+Shift+Enter`
- Cross-platform: `⌘+Shift++` (macOS) or `Ctrl+Shift++` (Windows/Linux)
- Function keys: `F1`, `F12`

**Rules:**
- Always use backticks, never bold
- Use `+` as separator (not `-`), to avoid ambiguity with the minus/hyphen key
- Capitalize only the first letter: `Ctrl`, `Shift`, `Enter` (not `CTRL`, `SHIFT`, `ENTER`)
- When a `+` key is part of the shortcut, context makes it clear: `⌘+Shift++` means Cmd, Shift, and the plus key

**Examples:**
- ✅ Press `⌘+I` to switch between command and Agent Mode
- ✅ Open the Code Review panel with `⌘+Shift++` (macOS) or `Ctrl+Shift++` (Windows/Linux)
- ✅ Press `Ctrl+G` to open the rich input editor
- ❌ Press **Enter** (should be `Enter`)
- ❌ `CMD-ENTER` (should be `⌘+Enter` or `Cmd+Enter`)
- ❌ `CTRL+G` (should be `Ctrl+G`)

### Menu paths
- Bold each UI element in a menu path; leave the > separator plain: **Settings** > **AI** > **Knowledge**
- For macOS menu paths, begin the path with the Apple icon (, Unicode `U+F8FF`).
  - **IMPORTANT — preserving the Apple icon**: The `U+F8FF` character is in Unicode's Private Use Area. It renders as the Apple logo only on Apple devices and is **invisible in most editors, terminals, and AI contexts**. It is frequently stripped during edits. When editing any line with a macOS menu path, always verify this character (UTF-8 bytes `EF A3 BF`) is present before the first `>`. If it has been stripped, re-insert it with: `printf '\xEF\xA3\xBF'`
- When referencing a menu path, CLI command, or URL for the first time on a page, orient the reader by identifying the application, website, or tool. Don't assume the reader knows which surface you mean.
- For URLs, name the surface even though the link provides the destination — not all readers will recognize what the URL points to.

**Use:**
- ✅ **Settings** > **AI** > **Knowledge**
- ✅   > **System Settings** > **Privacy & Security** > **Local Network**
- ✅ In the Warp app, go to **Settings** > **Platform**.
- ✅ In the Oz web app (oz.warp.dev), click **Schedules**.
- ✅ Navigate to the Oz web app at oz.warp.dev/schedules and click **New Schedule**.
- ✅ Find it with `oz environment list` on the Oz CLI or in the [Oz web app](https://oz.warp.dev).

**Don't use:**
- ❌ `macOS > System Settings > Privacy & Security > Local Network` (code format; use Apple icon, not "macOS")
- ❌ `macOS` > `System Settings` > `Privacy & Security` > `Local Network` (individual backticks; use Apple icon, not "macOS")
- ❌ **macOS > System Settings > Privacy & Security > Local Network** (entire path bolded including separator; use Apple icon, not "macOS")
- ❌ Go to **Settings** > **Platform**. (which app? orient the reader first)
- ❌ Go to oz.warp.dev/schedules and click **New Schedule**. (name the surface before the URL)
- ❌ Find it with `oz environment list`. (what CLI? orient the reader first)
- ❌ **System Settings** > **Privacy & Security** > **Local Network** (macOS path missing the Apple icon — `U+F8FF` must appear before the first `>`)

### UI elements
- Use bold for interactive UI elements (e.g., buttons, toggles, dropdowns, and the option you select from one)
- Describe UI elements by name, not just appearance or location. Prefer "In the sidebar, click **Platform**" over "Click the button on the left."
- Format checkbox names in bold. Omit the word "checkbox." Use "select" or "deselect," not "check" or "uncheck."
- Use quotation marks, not bold, for a field or label name that is not itself clickable. The interactive control next to it (the dropdown, the input, the option you choose from it) still gets bold.
- Agent names in explanatory prose and lists remain unbolded; naming an agent does not identify a clickable control.

**Use:**
- ✅ Click your profile photo in the top-right corner, then click **Settings**.
- ✅ In the sidebar, click **Platform**.
- ✅ Click the "Harness" dropdown and select **Claude Code** or **Codex**. ("Harness" labels the field but isn't itself clickable; the dropdown and its options are)

**Don't use:**
- ❌ In the API Keys section, click `+ Create API Key`.
- ❌ In the API Keys section, click `+ Create API Key`. (use bold, not backticks)
- ❌ Click `Create key`. (use bold, not backticks)
- ❌ Choose **Claude Code** or **Codex** in the **Harness** field. (the field label isn't interactive, so it shouldn't be bold)

#### Verbs for UI interactions
Use consistent verbs that match the type of UI element:
- **Click** — buttons, links, tabs, menu items, and dropdowns to open them
- **Enter** — text fields and input boxes
- **Select** — checkboxes, list items, and options within dropdowns or grouped lists
- **Choose** — date pickers and conceptual choices, not dropdown interactions
- **Toggle** — switches and toggle controls

**Use:**
- ✅ Click **Save**.
- ✅ Enter a name for the token.
- ✅ Select **read_repository**.
- ✅ Choose an expiration date.
- ✅ Toggle **Dark mode** on.

**Don't use:**
- ❌ Select **Save**. (use Click for buttons)
- ❌ Choose **Read** from the "Repository" dropdown. (write: Click the "Repository" dropdown and select **Read**.)
- ❌ Check **read_repository**. (use Select for checkboxes)

## Drafting by content type

Every documentation page should be drafted according to its content type. Identify the type before you start writing, then follow the structure and rules for that type below.

The type is not a formatting choice — it follows from what the reader is trying to do. Decide that first in the content design plan (`.agents/references/content-design-plan.md`), then pick the type that serves it. Picking a template first produces pages shaped by the template.

### Titles by content type

Each type has its own title convention. Sentence case applies to all of them; this is the additional per-type rule.

- **Conceptual** — "About [subject]", or a plain noun phrase naming the subject. ✅ `About environments` ✅ `Deployment patterns` ❌ `Understanding how environments work`
- **Procedural** — begin with a gerund, naming the task. ✅ `Configuring a self-hosted GitLab integration` ❌ `Self-hosted GitLab integration setup`
- **Reference** — a noun phrase naming what can be looked up. Avoid stacked nouns; use prepositions to break them up. ✅ `Keyboard shortcuts for the code editor` ❌ `Code editor keyboard shortcut reference`
- **Troubleshooting** — the symptom or the exact error message, so search matches what the reader typed.
- **Quickstart** — name the feature. ✅ `Quickstart for cloud agents` ❌ a bare `Quickstart`
- **Tutorial** — follow the procedural convention. Do not put "tutorial" or "guide" in the title.
- **Feature documentation (combined)** — if the page contains a procedure, use a task-based gerund title. Keep it general enough to cover the range of tasks on the page, and agnostic about which option the reader picks. ✅ `Setting repository visibility` ❌ `Making a private repository public`

### General guidance (all content types)

These rules apply regardless of content type:

- **Lead with the reader's task**: Follow [Opening paragraphs](#opening-paragraphs). Give the answer or first action before background or technical implementation.
- **Orient the reader before UI, CLI, or URL instructions**: When referencing a menu path, CLI command, or URL for the first time on a page, identify the application, website, or tool. Don't assume the reader knows which surface you mean.
  - ✅ "In the Warp app, click your profile photo, then go to **Settings** > **Platform**."
  - ✅ "In the Oz web app (oz.warp.dev), click **Schedules**."
  - ❌ "Go to **Settings** > **Platform**." (which app?)
- **Provide inline context for first references**: Assume the reader arrived directly at this page, not from a parent page. When a prerequisite, concept, or tool is mentioned for the first time, include: what the thing is (1 short clause), where to get or create it, and a link to the full reference.
  - ✅ "**A Warp API key** - Authenticate API requests with a key from **Settings** > **Platform** in the Warp app. See the API Keys reference for details."
  - ❌ "**An API key** - Create one in **Settings** > **Platform**." (what kind of key? Settings where?)
- **Include practical examples**: Show real-world scenarios, not just toy examples. Concrete examples help the reader understand when and why to use a feature. For enterprise or infrastructure-heavy features, prefer a complete example (a full config file, a linked sample repository) over a fragment — abstract features are hardest to trust without something concrete to point at.
- **Cross-reference related pages**: Link to related features, next steps, and deeper references so the reader can continue learning.
- **Sequence basics before jargon**: Explain what something is in plain language before introducing internal-sounding framing, deep lifecycle terminology, or advanced configuration. A reader who doesn't know the concept yet should never hit unexplained jargon in the first few paragraphs. Save advanced or self-referential concepts (e.g., a system that improves itself) for after the reader understands the basic flow.
- **Avoid appendix-style content**: Don't add a bullet list or table whose only job is to restate content already covered elsewhere on the page, such as an exhaustive index of tabs or settings that duplicates the dedicated sections below it. Weave supplementary details into the section they relate to instead of bolting them onto the end under a generic heading like "Good to know."
- **Don't over-specify counts or internals that will drift**: Describe a capability rather than naming an exact count of tools, steps, or subcomponents behind it (e.g., "a small set of tools" instead of "ten tools"). Precise counts go stale the moment the implementation changes, and a stale number is worse than no number.
- **Feature real differentiators structurally**: If a capability is a genuine advantage over the default path (an agent- or API-driven alternative to a UI flow, for example), give it real visual weight — a clear callout near the top of the relevant section, not a footnote after the primary steps are already done. Where something sits on the page communicates how important it is.
- **Verify claims against the live product, not just prior drafts**: Terminology, UI labels, and calculated values drift between rounds of review. Confirm names, labels, and metric definitions against the actual app, API, or codebase before publishing — especially for pages describing metrics or anything computed.
  - Record the source revision separately from deployment, stable-release, and live-checkout evidence. Merged code or checked-in production configuration does not prove that a customer can use a feature. Keep uncertain availability or policy claims conditional, omitted, or explicitly recorded for review.
  - A field in a published schema, a parser that accepts it, or behavior on staging is not availability evidence either. Before documenting a server-backed field, endpoint, or behavior, confirm its server flags are on in production with `.agents/skills/doc_quality_policy/server_rollout.py`. See Gate 0 in `.agents/references/docs-worthiness-criteria.md`.
- **Preserve page purpose**: Removing a page or changing its purpose requires human approval. An unsupported claim calls for a narrow correction, not permission to turn a transition guide into a chooser. Record the reader task, ownership across sibling pages, repetition removed, and useful understanding preserved in the editorial verdict.
- **Use one positioning source**: Follow `.agents/rules/warp-positioning.md` for framing and `.agents/references/terminology.md` for names. Positioning is demonstrated through relevant workflows, not mandatory slogans.

#### Check connected procedures

When readers can combine procedures from this page and related pages, read and check those procedures together:

* **Starting work** - Identify the event that starts each task, the rule that handles it, and the agent that receives it.
* **Overlapping rules** - Check whether the same event can match more than one rule. State whether both rules are intended to act. If only one should act, explain how to make their conditions exclude each other; do not assume their order prevents overlap.
* **Existing exclusions** - When adding a condition to a rule, preserve the conditions already there. For example, adding a label to an exclusion list must not remove labels the rule already excludes.
* **Unmatched inputs** - State what happens when an input matches none of the specialized rules. Verify whether a general rule handles it or no task starts.
* **Work already in progress** - Verify whether configuration changes affect only new tasks or also existing work. Check which agent, settings, permissions, and conversation continue to be used. Do not promise that changing a rule transfers existing work unless that behavior is verified.
* **Passing work to the next stage** - State what information the next agent receives, what result it must return, where it stops, and which decisions require a person.
* **Tests** - Include a matching input, an input that matches overlapping conditions, an input that matches none of those conditions, and an existing conversation when the workflow supports continuation. State the expected result for each test. If a test cannot be run, record that limit rather than reporting success.

### Conceptual

**What it is**: Explains what something is, why it exists, and how it works at a high level.

**When to use**: For pages that help the reader *understand* a topic without guiding them through a specific task. Examples: product overviews, architecture explanations, design philosophy.

**Structure**:
1. Opening paragraph with what the feature/concept is and its primary benefit
2. Key concepts or components
3. How it works (system behavior, architecture, data flow)
4. When to use it and when not to (decision guidance)
5. Related pages

**Rules**:
- Explain "what" and "why" before "how"
- Define new terms when they first appear
- Use diagrams or architecture descriptions where they clarify relationships
- Do NOT include step-by-step procedures — link to a procedural or quickstart page instead
- Show real-world scenarios, not just abstract descriptions

**Existing examples**: `factories/infrastructure.mdx`, `platform/index.mdx`

**Template**: `.agents/templates/conceptual.md`

### Procedural

**What it is**: Task-oriented, step-by-step instructions to accomplish a specific goal.

**When to use**: When the reader needs to *do* something. Examples: configuring an integration, creating an API key, setting up an environment.

**Structure**:
1. Opening sentence stating what the reader will accomplish
2. Prerequisites (with inline context for each — see General guidance)
3. Numbered steps
4. Expected outcome or confirmation (what success looks like)
5. Troubleshooting for common issues (optional but recommended)

**Rules**:
- **Keep prerequisites concise and early.** Put requirements before the steps that depend on them. State requirements in unbolded bullets rather than bold labels followed by explanations. Link setup details. State a step-specific condition before its action when it determines whether, when, or by whom to act. Put procedure-wide requirements in prerequisites rather than repeating them in each step. Keep required access, credential types, and technical constraints explicit. This also applies to quickstarts.
- **Keep steps focused, not artificially atomic.** Aim for one primary action per step, but group tightly related actions together when they share the same UI context and doing so keeps the procedure at a readable length. Up to ~3 related actions per step is acceptable. Use judgment: a simple task shouldn't require 10+ steps, but a single step shouldn't be a mini-procedure either.
  - Acceptable groupings: actions on the same form (entering a name and choosing an expiration date), a click that reveals the next target (clicking to expand a section, then clicking the revealed item), or a short natural sequence within the same UI area.
  - Give each instruction its own sentence even when related actions share a numbered step. Keep details of a single action together.
  - Avoid grouping actions that span different areas of the UI or that would make a step hard to scan at a glance.
  - **Separate reference detail from the action.** Link a long lookup list to its owning reference. Keep facts needed for the immediate choice beside the step; use a short callout only within the callout budget.
    - ✅ A step reading "In the **Auth** field, choose a compatible, team-owned secret from the list or click **New auth secret** to create one," followed by a `:::note` listing which credential type each option accepts.
    - ❌ Folding the full list of accepted credential types into the same sentence as the instruction, so the action is buried in reference detail.
- **Separate setup, instructions, and testing.** Give each of these jobs its own step or group of related steps:
  - **Configuration** - Show where to create or edit the agent and choose its repository, environment, runtime, or other required settings.
  - **Access** - Show where to configure the tools, permissions, URLs, and credentials the agent needs. State when credentials are optional or required; do not require a test account for a path that needs no sign-in.
  - **Instructions** - List what the agent must do in its skill or prompt. Writing an instruction does not install a tool or grant permission to use it.
  - **Testing** - Apply the configuration before testing. Give a concrete test input and describe the behavior and evidence that prove it worked. A completed run alone does not prove the requested checks happened.
- **Motivate steps before giving instructions.** Briefly explain WHY before HOW, especially for setup steps. A single sentence of motivation prevents the reader from wondering "why am I doing this?"
  - ✅ "Export your API key so the CLI can authenticate your requests automatically."
  - ❌ "Export your API key as an environment variable." (why?)
- **Support existing configurations.** If the reader can reuse an agent or resource, show how to find and edit or select it as well as how to create a new one. For file-based setup, identify the existing file or agent directory to edit. Do not tell readers to create a duplicate or imply that a new resource takes over existing work.
- **Orient within the step, not just on first mention.** The page-level rule above ("Orient the reader before UI, CLI, or URL instructions") also applies inside a single step: name the field, dropdown, or location the action happens in before naming the action itself. Don't rely on referring the reader back to an earlier section instead — a step should stand on its own for a reader who lands on it directly.
  - ✅ "Click the 'Harness' dropdown and select **Claude Code** or **Codex**."
  - ❌ "Choose **Claude Code** or **Codex** in the **Harness** field." (names the action before the location)
- After key steps, state what readers should see or how to verify the result before moving on.
- Test all instructions for accuracy.
- Provide troubleshooting for common failure points.
- **Explain the default before the override.** When documenting configurable infrastructure or advanced settings, state the default behavior and the common case first, then cover manual overrides. Don't lead with the full matrix of options before establishing what "just works" out of the box.

**Existing examples**: `agents/cli/oz-cli/api-keys.mdx`, `platform/integrations/slack.mdx`

**Template**: `.agents/templates/procedural.md`
#### Reader-understanding test

Keep the information needed to make a choice, understand a consequence, or check a result beside the relevant step. Explain what a selected agent, environment, or credential is used for, not only its example name. Put safety limits beside the action they restrict. Repeat those limits inside a prompt that readers can copy and use separately from the page. Use the shortest clear wording without leaving required actions unstated. An explanation elsewhere does not replace information needed to follow the current step.

Cut repetition that adds no understanding. Link background not needed for the immediate task. For example, retain why a Docker image needs the project's toolchain; cut a second paragraph repeating that execution happens in the cloud.

### Quickstart

**What it is**: A specialized procedural doc that gets the reader to a working result fast, with only the essential steps. Style "quickstart" as one word, lowercase (unless starting a sentence or in a title).

**When to use**: When the reader is ready to try one bounded task. Keep just-in-time teaching needed for choices, consequences, and success. Apply the [reader-understanding test](#reader-understanding-test); link broader conceptual background.

**Scope**: Aim for about five minutes and roughly 600 words. Use the budget as a review signal: cut padding first, justify necessary exceptions, and consider a tutorial if the remaining task is a longer workflow. Do not fabricate a completion time or change the page's purpose solely to meet a budget.

**Structure**:
1. Opening paragraph: who it is for, the prerequisites and prior knowledge assumed, what the reader will end up with, and a supported time estimate when available
2. Prerequisites (minimal — link to full setup docs rather than inlining lengthy setup)
3. Numbered steps (as few as possible to reach a working result)
4. Troubleshooting (optional — link to existing troubleshooting content rather than writing new)
5. Next steps: a one-line recap, then 2-3 actionable next steps, always including a link to the conceptual page for the feature

**Rules**:
- **Set a descriptive frontmatter title.** Starlight renders it as the H1; do not add a body H1. Don't use a bare "Quickstart".
  - ✅ `title: Quickstart for cloud agents`
  - ❌ `title: Quickstart` (quickstart for what?)
- Minimize prerequisites — the reader should be able to start quickly.
- Keep steps focused on the critical path — defer edge cases and advanced options to other pages.
- Link out rather than replicating content, so the flow is not interrupted.
- Use code blocks and screenshots generously; visual confirmation reassures the reader they are on track.
- Keep the first-use context needed to follow each step; do not assume familiarity with every concept.
- All procedural rules apply (focused steps, motivate steps, expected outcomes).

**Existing examples**: `platform/quickstart.mdx`, `getting-started/quickstart/installation-and-setup.mdx`

**Template**: `.agents/templates/quickstart.md`

### Reference

**What it is**: Structured factual information for lookup. The reader already knows what they want to do and needs specific details.

**When to use**: For CLI commands, API endpoints, configuration options, keyboard shortcuts, error codes.

**Structure**:
1. Definition or behavior the reader came to look up, with brief orientation only where needed
2. Syntax or usage pattern
3. Options, parameters, or fields (with descriptions)
4. Examples

**Rules**:
- Be exhaustive — document every option, flag, and configuration value.
- Use consistent formatting for parameters (e.g., `--flag` in backticks, description as a dash-separated list item).
- Alphabetize entries where ordering doesn't matter.
- Keep descriptions factual and concise — this is for lookup, not learning.
- Include at least one practical example for each command or endpoint.

**Existing examples**: `agents/cli/oz-cli/index.mdx`, `factories/api-and-sdk/index.mdx`

**Template**: `.agents/templates/reference.md`

### Troubleshooting

**What it is**: Problem → cause → solution format. The reader has encountered an issue and needs to fix it.

**When to use**: For known issues, common errors, and diagnostic guides.

**Structure**:
1. Problem or symptom as the header (use the exact error message or a clear description of the symptom)
2. Brief explanation of the cause
3. Solution steps (numbered, following procedural rules)
4. Workaround if a full fix isn't available

**Rules**:
- Use the problem or error message as the header — this helps with search.
- Group related issues under broader category headers (e.g., "SSH", "Shells").
- Provide workarounds when a fix isn't available.
- Link to related troubleshooting pages and support channels.

**Existing examples**: `support-and-community/troubleshooting-and-support/known-issues.mdx`, `agents/cli/oz-cli/troubleshooting.mdx`

**Template**: `.agents/templates/troubleshooting.md`

### FAQ

**What it is**: Question-and-answer format for common questions.

**When to use**: Rarely. **Default to "not an FAQ."**

An FAQ page pulls answers away from the page that owns the topic. The reader who lands on the owning page does not find the answer, the reader who lands on the FAQ gets an answer without its context, and the two drift apart as the product changes. Most content that arrives as "we should FAQ this" belongs on an existing conceptual, reference, or troubleshooting page.

**Admission rules — all three must hold before creating or extending an FAQ page:**

1. **The questions are genuinely cross-cutting.** They span several features or pages, so no single page owns them. Questions about one feature belong on that feature's page.
2. **There is no canonical home.** If any existing page could answer the question in context, answer it there instead. "It would be buried on that page" is a signal the page needs restructuring, not that the answer needs a second home.
3. **The question is one a reader actually asks**, in their own words, sourced from support tickets, Slack, or community threads — not one invented to organize existing content.

Before adding a question to an existing FAQ page, apply the same test. FAQ pages grow by accretion; each addition should have to justify itself.

**Where it goes instead:**

- "What is X / how does X work?" → conceptual page for X
- "What are the limits / which plans include X?" → reference section on the owning page
- "Why did I get error Y?" → troubleshooting section, keyed on the error
- "How do I do Z?" → procedural section on the owning page

**Structure**:
```markdown
### Question in the user's voice?
Direct answer with actionable information. Include links to relevant documentation.
```

**Rules**:
- Write questions in the user's voice ("Can I use my own API key?" not "BYOK support").
- Lead with a direct answer, then provide detail.
- Keep answers concise — link to full documentation for deeper topics.
- Group questions by theme (e.g., "General", "Billing", "Errors").
- Never let an FAQ answer become the only place a fact lives. It should summarize and link, not own.

**Template**: `.agents/templates/faq.md`

**Existing examples**: `agents/getting-started/faqs.mdx`, `support-and-community/plans-and-billing/pricing-faqs.mdx`

### Tutorial (Guides section)

**What it is**: A practical, task-oriented walkthrough of an entire workflow, start to finish. Tutorials live in the `src/content/docs/guides/` directory (the "Guides" Astro Starlight space) and can include video, written steps, or both.

"Guides" is the name of the section, not a content type. It holds both **tutorials** and **quickstarts**; pick between them by scope before drafting:

- **Quickstart** — one bounded task with necessary first-use teaching; apply the scope and reader-understanding guidance above.
- **Tutorial** — a full workflow with context at the decision points, for someone extending a basic understanding to solve a real problem.

**A tutorial requires that a quickstart already exists** for the product area. If there is no quickstart, write that first — otherwise the tutorial absorbs setup content that belongs in a shorter page, and readers who only wanted to get started have to wade through the whole workflow.

**When to use**: For educational content that teaches a workflow or use case — not feature documentation (which belongs in the main docs). Tutorials focus on the "how" with real prompts and reproducible results, and are more conversational than other content: a developer-to-developer conversation that stays accessible to varied technical backgrounds.

**Structure**:
1. Frontmatter with `description` (for SEO and search)
2. H1 title — task-oriented, reads like a search query (e.g., "How to Set Up Claude Code" not "Claude Code Setup Tutorial")
3. One-sentence goal — what the reader will accomplish
4. Video embed (if applicable) — kept but not the primary content
5. Prerequisites (if any)
6. Numbered steps with exact prompts/commands
7. Inline explanation of why at decision points. Link to open-source repos when available.
8. Productivity tips (optional) — showcase relevant features as natural workflow extensions
9. "What you achieved" summary at the end with links to related docs

**Rules**:
- Titles should be task-oriented and scannable. Use shortened titles in the Astro Starlight nav and full descriptive titles in the article H1. Do not put "tutorial" or "guide" in the title.
- For SEO: capture the non-branded query when possible. Write the title a developer would actually search for ("How to Set Up Claude Code" not "How to Set Up Claude Code in Warp").
- All procedural rules apply (focused steps, motivate steps, expected outcomes).
- **Give real examples, not placeholders.** Do not write "enter a commit message" — supply an appropriate one that matches the preceding steps.
- **Include troubleshooting.** Acknowledge what commonly goes wrong in this workflow and how to recover. This is what most distinguishes a tutorial from a quickstart, which only links to existing troubleshooting.
- **End with a conclusion, then next steps.** Review what the reader built, referring back to the example from the introduction, then give 2-3 actionable next steps.
- Do not state an expected completion time — it varies too much by experience level. Quickstarts include one only when supported.
- Link to relevant feature documentation in the main docs where concepts need deeper explanation.
- When a tutorial has a companion video, the written content should stand alone — a reader should be able to follow it without watching the video.

**Template**: A copyable starting template is available at `.agents/templates/guide-page.md`. The filename is a holdover from when this type was called "guide"; the `draft_guide` skill uses it too.

**Existing examples**: `guides/external-tools/sentry-mcp-fix-sentry-error-in-empower-website.mdx`, `guides/build-an-app-in-warp/building-a-real-time-chat-app-github-mcp-railway.mdx`


### Feature documentation (combined pattern)

This is the most common page type in Warp's docs (~75+ pages). A feature documentation page combines **conceptual** and **procedural** content in one page: it explains what a feature is, then shows how to use it.

**Structure**:
1. Opening paragraph with what the feature does and its primary benefit
2. Key features list (bulleted, bold term + dash + description)
3. How it works (conceptual — explain the system behavior)
4. Usage or configuration sections (procedural — step-by-step instructions)
5. Related pages

**Rules**:
- Apply the **conceptual** rules to the explanatory sections (explain what and why, define terms, no procedures in the overview).
- Apply the **procedural** rules to the step-by-step sections (one action per step, motivate steps, expected outcomes).
- Keep the conceptual and procedural sections clearly separated with distinct headers.
- **Never fold quickstart or tutorial content into a combined page.** Conceptual, procedural, reference, and troubleshooting sections can coexist here; quickstarts and tutorials cannot. Both are defined by a scope budget and a single continuous path, and both lose their purpose once embedded in a longer page. Link to them instead.
- **Order sections from broad to specific**: conceptual, then reference, then procedures in lifecycle order (enable, use, manage, disable, destructive actions), then troubleshooting.
- Use a task-based gerund title that stays agnostic about which option the reader chooses — `Setting repository visibility`, not `Making a private repository public`.

Past roughly 1500 words, cut padding and repeated sibling-page content first. Split only if the remaining useful content still needs separate pages; preserve necessary facts by linking or relocating them.

**Existing examples**: `agents/capabilities/skills.mdx`, `factories/environments.mdx`

**Template**: `.agents/templates/feature-doc.md`

## Page templates

Concrete page scaffolds for each content type are in `.agents/templates/`. Use these as starting points when creating new pages — but pick the type from the content design plan first, not by browsing this list:

- **Conceptual** — `.agents/templates/conceptual.md`
- **Procedural** — `.agents/templates/procedural.md`
- **Quickstart** — `.agents/templates/quickstart.md`
- **Reference** — `.agents/templates/reference.md`
- **Troubleshooting** — `.agents/templates/troubleshooting.md`
- **FAQ** — `.agents/templates/faq.md` (read the FAQ admission rules before using this one)
- **Tutorial** — `.agents/templates/guide-page.md` (filename is a holdover from when the type was called "guide")
- **Feature documentation (combined)** — `.agents/templates/feature-doc.md`

One template is not a page scaffold: `.agents/templates/content-design-plan.md` is the fill-in artifact completed *before* drafting, presented to the requester in an interactive session and included in the PR body in every case. See `.agents/references/content-design-plan.md`.

Every template carries its guidance as **bracketed instructions** in the body, not HTML comments — agents deprioritize comments, so the guidance would be skipped. Each one opens with a removal note; delete every bracketed instruction, including that one, before shipping.

Each **page** template also sets `title` in frontmatter and adds no H1 to the body. Starlight renders the frontmatter title as the page H1, so a body H1 produces a duplicate. This does not apply to the content design plan template, which is a PR body section rather than a page.

### Closing section

Every page ends with one of two sections, chosen by content type:

- **`## Next steps`** — quickstarts and tutorials. The reader just finished something and needs forward momentum: a one-line recap, then 2-3 actionable next steps, always including the conceptual page for the feature.
- **`## Related pages`** — every other type. The reader wants lateral material, not a sequel.

Do not use alternative names such as "Related capabilities", "Related resources", "Further reading", or "See also". Whichever section applies, it goes last and contains at least one internal link whose anchor text names the destination.

Use the same link-list format in both sections:

- Start each bullet with `* [Destination title](URL)`. Do not add bold formatting or a redundant label before the link.
- Add a description only when it helps the reader understand why to open the destination. Omit it when the link text provides sufficient context.
- Separate a description from the link with a spaced hyphen (` - `), not an em dash, en dash, or colon.
- Capitalize the description's first word and preserve proper-name capitalization. Use sentence case, not title case.
- Keep descriptions short and omit terminal punctuation. Explain the reader's next action or the destination's value rather than repeating its title.
- Name an action, not only a capability: "Compare configurations on the same tasks," not "Includes a dashboard." Do not repeat a neighboring link's guidance in another destination's description.

```markdown
* [Third-party CLI agents overview](/agents/cli-agents/overview/) - Compare supported CLI agent integrations
* [How to run unattended agents](/guides/agent-workflows/how-to-run-unattended-agents/) - Start recurring or event-driven cloud agents
* [Claude Code](/agents/cli-agents/claude-code/)
```

## Terminology standards

Use these terms consistently throughout all documentation. For the full canonical glossary with usage notes, see `.agents/references/terminology.md`.

### Core features

Product feature names retain their standard capitalization. Match the exact casing shown in the UI.

- **Warp Terminal** for the terminal experience; **Warp** for the overall offering
- **agent** / **agents** (lowercase) - the generic concept, covering any agent on any surface. See [Capitalizing "agent"](#capitalizing-agent) for the full rule.
- **Agent Mode** (not "agent mode" or "Agent-mode")
- **Terminal and Agent modes** - The two distinct modes in Warp: terminal mode (for shell commands) and Agent Mode (for multi-turn agent conversations). Use "Terminal and Agent modes" on first reference; use "terminal mode" or "Agent Mode" individually in subsequent references. Do not use "agent modality" or "Agent Modality" — this was an internal name that is not user-facing.
- **Cloud Agents** (capitalized as a product section/feature name; lowercase "cloud agents" in most contexts)
- **Warp Drive** - Shared workspace for saving and organizing commands, workflows, and environment variables across your team.
- **Codebase Context** - Warp indexes your Git-tracked codebase to help agents understand your code.
- **Admin Panel** - Administration surface for a team or Enterprise workspace, including members, roles, and billing.
- **Agent Management Panel** - Interface for viewing and managing running agents (not "agent dashboard" or "agent manager").
- **Agent Memory** - Persistent, cross-harness memory layer for cloud agents that captures durable facts, decisions, and outcomes across conversations (currently in research preview). Capitalize as a feature name; use lowercase "memory store" for individual stores.
- **Handoff** - Feature for moving agent work between a local Warp session and the cloud, or continuing a finished cloud run; supports local-to-cloud, cloud-to-cloud, and cloud-to-local. Capitalize as a feature name; lowercase "hand off" only as a verb.

### Team and workspace terminology

Use "team" by default for self-serve customers. Reserve "workspace" and workspace roles for Enterprise, except when matching a literal UI label or explaining an actual billing, permission, or policy scope. A self-serve team has one owner; additional admins depend on the plan and are not Enterprise-only. Adding an admin is not transferring ownership. Follow the [team and workspace glossary](.agents/references/terminology.md#team-and-workspace-terms) for scoped role definitions and literal-interface exceptions.

Keep team and administration guidance scoped to the reader's product: Terminal collaboration, Automation Platform team controls, factory administration, or Enterprise workspace policies. Reuse the shared definitions, but link to the relevant product or setting rather than routing every reader through Terminal. Enterprise owns workspace-wide Admin Panel policy guidance.

### Capitalizing "agent"

This is the single most drifted term in the docs, so the rule is narrow on purpose.

- **Warp Agent** - Capitalized, singular, treated as a proper noun. Use it for Warp's built-in agent harness, especially when contrasting with third-party agents (Claude Code, Codex, and so on) or when referencing the Settings label (**Settings** > **Agents** > **Warp Agent**).
- **In prose, it takes the definite article: "the Warp Agent".** The bare form is for headings, sidebar labels, page titles, and the Settings path. "Runs the Warp Agent" reads correctly; "runs Warp Agent" reads as a different product.
- **agent** / **agents** - Lowercase everywhere else. This is the generic concept and covers any agent on any surface, including cloud agents and third-party CLI agents.
- **Proper nouns keep their capital A.** `Agent Mode`, `Agent Profiles`, `Agent Memory`, `Agent Management Panel`, and `Warp Agent CLI` are feature names, not instances of the generic term.

- **Warp's Agents** - Approved plural phrasing when referring to agents in Warp (for example, in overviews or descriptions such as "LLMs for Warp's Agents"), alongside generic "agents".
- ❌ **Avoid singular "Warp's Agent", "Warp's agent", and "Warp's own agent".** Standardize on **"the Warp Agent"** (or **"The Warp Agent"** at the start of a sentence) for the built-in harness; `style_lint` enforces this with the `warp-agent-phrasing` check. Rewrite instead:

  - Referring to the built-in harness → "the Warp Agent"
  - Referring to agents generally → "agents" or "Warp's Agents"
  - Referring to the server-side runtime → "the Warp Agent harness"

  Exemptions: approved plurals ("Warp's Agents" / "Warp's agents"), possessive modifiers of other nouns or features ("Warp's Agent Mode", "Warp's Agent Management Panel", "Warp's agent observability", "Warp's agent interface", "Warp's agentic terminal"), and historical changelog entries.

✅ "The Warp Agent can run commands and edit files." (the built-in harness)
✅ "Ask the Warp Agent to translate your settings." (standardized singular phrasing)
✅ "Choose from top LLMs for Warp's Agents." (approved plural phrasing)
✅ "Profiles control how agents behave." (generic)
❌ "Ask Warp's Agent to translate your settings." (use "the Warp Agent")
❌ "Warp's agent can run commands." (ambiguous singular)

### Automation Platform terminology

Renamed from "Oz" on 2026-08-18. The `oz` binary, legacy web app, and historical transition references retain their names. No retirement deadline or replacement command mapping is established here. See `.agents/references/terminology.md` → "What still says Oz".

#### The article rule
"Oz" was a proper noun and read correctly bare. "Automation Platform" is a common-noun phrase, so it needs a definite article in referential positions. This is the most common mistake when writing about the platform.

- **Referential** (subject, object, possessor) takes "the": "with the Automation Platform", "The Automation Platform provides", "the Automation Platform's backend".
- **Attributive** (modifying a following noun) stays bare: "Automation Platform settings", "Automation Platform-hosted", "Automation Platform overview".

Write the name as `{VARS.WARP_AUTOMATION_PLATFORM}` in body prose or `{{WARP_AUTOMATION_PLATFORM}}` in frontmatter, never as a literal string, and keep the article outside the token. `style_lint` enforces both halves: `hardcoded-var` catches the literal, `platform-determiner` catches the missing article.

#### Warp Agent vs the Automation Platform
- **Warp Agent** — Warp's built-in agent harness. Use "Warp Agent" when specifically referring to the built-in harness, especially when contrasting with third-party agents (Claude Code, Codex, etc.), or when referencing the Settings label (**Settings** > **Agents** > **Warp Agent**).
- **The Automation Platform is the platform, not the agent.** Never introduce it as "Warp's agent" or equate the two. The Automation Platform runs and coordinates agents; the Warp Agent is the agent.
- **Automation Platform** — Warp's programmable platform for running and coordinating agents at scale
- There is typically one Warp environment per user session. The Automation Platform can run many agents concurrently, across machines, repos, and teams.

#### Core terms
- **agent** - A combination of agent instructions (skill or prompt), trigger (cron, webhook, manual), environment (local, cloud), profile, and host. Agents can be local or cloud. Use lowercase "agent" in most contexts; use "Warp Agent" only when referring specifically to the built-in Warp harness.
- **cloud agent** - An agent running in the cloud, from a trigger, schedule, or started from someone's local machine
- **subagent** - A child agent created by a parent agent to parallelize or delegate work
- **conversation** - An interactive execution lifecycle within the Warp Terminal, regardless of whether it's local or in the cloud
- **Automation Platform** - Warp's programmable platform for running and coordinating agents at scale
- **cloud agent run** - A single execution lifecycle of an agent, including actions, outputs, and logs. Always cloud-based. Use `{VARS.PLATFORM_RUN}`. On factory-specific pages, write "factory run" directly.
- **Environment** - The execution context for an agent, including repo access, dependencies, secrets, compute, and runtime configuration
- **cloud agent dashboard** - The app surface to manage all runs, unified across the Warp app and web. Use `{VARS.DASHBOARD}`. On factory-specific pages, write "factory dashboard" directly.
- **Oz web app** - The legacy web app for standalone workflows; use `{VARS.WEB_APP}`. Verify a workflow's factory equivalent before retargeting its instructions.

#### Oz CLI commands
- `oz agent run` - Run a local agent
- `oz agent run-cloud` - Run an adhoc cloud agent
- `oz integration create` - Install integrations (Slack, Linear)
- `oz environment create/list/get/update/delete` - CRUD on environments
- `oz schedule create/list/get/update/delete` - CRUD on scheduled cloud agents
- `oz secret create/list/update/delete` - CRUD on Warp-managed secrets
- `oz run list/get` - Get info on cloud agent runs

#### Preferred phrases
The platform is not something you address — it runs and coordinates agents, and the agent is what you ask. The older "Ask Oz to..." phrasings worked only because "Oz" was doing double duty as both platform and assistant, which the rename ended.

- ✅ "Ask the agent to..."
- ✅ "Run an agent on the Automation Platform"
- ✅ "The Automation Platform can run this on a schedule"
- ❌ "Ask the Automation Platform to..." — you ask an agent, not a platform

#### Terms to avoid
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
- ❌ "Ambient Agents" / "ambient agents" → Use "Cloud Agents" / "cloud agents" ("ambient" is no longer a product term)
- ❌ "Agent Modality" or "agent modality" → Use "Terminal and Agent modes" (this was an internal name, not user-facing)
- ❌ "agent identity" / "agent identities" → Use "agent," "agents," or "cloud agent(s)" in user-facing copy. Use legacy API names such as `agent_identity_uid` or `/agent/identities` only when documenting the exact field, path, or compatibility behavior.
- ❌ A bare "Automation Platform" in a referential position → Add "the". See [The article rule](#the-article-rule).
- ❌ The literal string "Automation Platform" in prose → Use `{VARS.WARP_AUTOMATION_PLATFORM}` / `{{WARP_AUTOMATION_PLATFORM}}`.

### Warp Factories terminology

**Warp Factories** names the infrastructure platform and is always written in full. An individual **factory** is a common noun and is always lowercase. A bare capitalized **Factory** is never a proper noun. Use `.agents/rules/warp-positioning.md` for the platform's positioning and its distinction from a customer's workflow.

- ✅ "Warp Factories is in Early Access" (the platform name; verify availability separately)
- ✅ "your factory", "each factory's agents", "factory dashboard", "factory run", "factory agents"
- ❌ "the Factory", "your Factory", "Factory runs", "Factory metrics"
- ❌ "Factories" on its own to mean the platform → write "Warp Factories"

Sentence-initial capitals are positional, not proper nouns — a heading or sidebar label may begin "Factory agents" for the same reason it would begin "Cloud agents." The rule governs mid-sentence prose. `style_lint` enforces it with the `factory-proper-noun` check.

**Approved feature names:** **Factory Blueprints**, **Factory Workers**, **Factory Skills**, **Factory Automations**, **Factory Components**, and **Factory MCP** retain their capitalization in prose and headings. Use plural agreement for **Factory Components**: "Factory Components give," not "Factory Components gives." Use lowercase "blueprint," "worker," "skill," "automation," and "component" for individual resources, including plurals: "Use Factory Automations" but "edit your factory's automations." The general **Skills** feature keeps its name outside factory-specific contexts. The MCP server registers as `warp-factory`.

Keep contextual sidebar labels short: **Blueprints**, **Workers**, **Skills**, and **Automations**. These labels do not rename the features. Headings and labels use sentence case; their leading capital does not make a generic resource a proper noun.

Capitalize **Benchmarks** for the feature, but lowercase "a benchmark" and "benchmark suite"; do not introduce "Factory Benchmarks." Retain **Scorer**/**Scorers** for the feature and configured instances ("create a Scorer"), with lowercase generic counts and file listings ("two scorers"). Capitalize **Self-improvement** for the feature or named view, and **Artifacts** for exact named categories; lowercase generic concepts and artifacts.

**Metrics** names the metrics page in the production desktop web app. Lowercase "factory dashboard" describes the broader management surface, not that page. Do not replace generic "dashboard" references with "Metrics" or change `/dashboard` routes. Match the actual displayed label in surface-specific instructions.

Verbatim UI strings — "Factory name," "Foreman name," "Factory integrations," "Add your Factory to your team," "Factory running!", and the **Factory definition** sidebar label — retain their displayed spelling. Non-clickable labels remain quoted rather than bold. Generic resources and roles, such as runners, environments, secrets, webhooks, foreman, and agents, remain lowercase.

See `.agents/references/terminology.md` → "Warp Factories terminology" for the full glossary.

### Technical terms
- **AI** (not "A.I.")
- **allowlist** / **denylist** (not "whitelist" / "blocklist")
- **codebase** (one word, lowercase unless part of feature name)
- **command-line** (hyphenated when used as adjective)
- **Git repository** or **repo** (not "git repository")
- **macOS** (not "Mac OS" or "Mac")

### Billing and credits
- Prefer named tiers such as "the Build plan" or "the Business and Enterprise plans" when the context is clear. Use "Warp Agent plans" and "Warp Factories plans" to establish scope or distinguish the two families, not as a qualifier on every reference. Keep their billing flows separate. Use "Warp Terminal" for the terminal experience and "the Warp Agent" for the built-in agent. Shortening a plan reference does not change local versus cloud eligibility or funding rules. Follow [Product-qualified plans](.agents/references/terminology.md#billing-and-credits) for eligibility and billing terminology.
- **usage** - the general term for metered inference, Warp-hosted compute, and platform activity. Explain the billing unit where it affects the reader's task, not in every paragraph. Name plans naturally: "Free," "Build," "Max," "Business," and "Enterprise," not "dollar-billed Free" or "self-serve dollar Max."
- **included usage** / **purchased usage** - distinguish the monthly allowance from additional usage purchases and contract-specific pools.
- **dollar usage** - a usage balance, not the subscription price or necessarily the amount paid for a purchase.
- **credits** (lowercase, not "AI credits") - use when an account bills in credits, for credit display units, and for exact product labels.
- **Add-on Credits** - preserve the exact capitalization when quoting a shipped UI label or a purchase shown in credits.
- **compute usage** / **platform usage** - charge components, not necessarily separate allowances. Use credit-named terms when an account bills in credits.
- Keep credit-named public identifiers, error codes, CLI labels, and URLs unchanged. See `.agents/references/terminology.md` for purchase-limit and display-unit guidance.

Current prices belong on [Warp pricing](https://www.warp.dev/pricing), not in duplicate purchase tables. The billing pages own charge components, purchase controls, and contract exceptions; FAQs summarize and link to those owners. Distinguish the inference rate, a purchase premium, the usage balance, and the amount paid. A purchase premium is not a second inference-rate multiplier.

Match a control's shipped label without letting that label define all surrounding prose. For example, explain "conversation usage," then identify **Credit usage** as the item in `/statusline`. A documentation edit does not rename a product control or public identifier.

Scope credential claims by configuration: personal device keys, team-managed keys and endpoints, connected subscriptions, and third-party harness credentials are different paths. Don't apply "not stored by Warp" or "not available to cloud agents" to all customer credentials. See the glossary's [inference configuration terms](.agents/references/terminology.md#inference-configuration).

#### Usage prerequisites and setup instructions

State the funding requirement, give a short action if needed, and link to the canonical billing page. Prefer "usage balance" and "add usage" to vague conditions such as "sufficient eligible usage." Do not imply that every reader must make a purchase when included usage or a contract allowance may already cover the work.

* **Separate access from funding** - Team membership, plan access, and available usage are different requirements. Keep required access visible; link to its reference rather than copying plan tables.
* **Match the balance to the workflow** - Use team-balance wording for factory setup. Standalone cloud runs can be individual or team runs; don't add a team requirement to individual workflows. For schedules and API-triggered runs, preserve or link to which user or team is billed.
* **Keep exceptions with their owner** - Billing pages own balance eligibility, spending controls, charge components, and Enterprise terms. Preserve a condition needed for the current task, but don't duplicate those rules in every prerequisite list. Don't apply standalone integration restrictions to factory integrations without verification.
* **Preserve technical precision** - "Eligible" can be necessary when distinguishing usable balances in billing references. Keep credit-named UI labels, identifiers, error codes, URLs, and credit-billed contexts; this is not a blanket terminology replacement.

Examples to adapt, not mandatory boilerplate:

* **Factory setup** - "Available usage in your team's balance for factory runs. Add usage if needed. See access and billing requirements."
* **Individual or team cloud runs** - "Available usage for cloud runs. Add usage if needed. See access and billing requirements."
* **Scheduled runs** - "Available usage for the user or team billed for the schedule. Add usage if needed. See run identity before choosing which agent runs it."

In published copy, link the billing-reference phrase to the owning page or section. If the funding source or access rule is unverified, ask the product or billing owner; do not invent a uniform policy for consistent wording.


### UI elements
- **Settings** (capitalized when referring to the Settings panel)
- **Command Palette** (capitalized)

## Content variables
Product names and key strings are defined in `src/data/vars.ts` as the `VARS` object. Updating a value there propagates it to every page that uses the variable — both frontmatter and body prose — on the next build. This makes future renames a one-line change.
### Option A — body prose (MDX imports)
After the closing `---` of the frontmatter block (not inside it), add the import as the first line of the file body. Then use `{VARS.KEY}` inline in prose. TypeScript catches typos at compile time.
```mdx
---
title: "{{WARP_AGENT_CLI}} reference"
description: "Use the {{WARP_AGENT_CLI}} to run and manage agents."
---
import { VARS } from '@data/vars';

Use the {VARS.WARP_AGENT_CLI} to run agents from the command line.
```
Note: this example also shows Option B in the frontmatter (`{{WARP_AGENT_CLI}}`). Both can appear in the same file — Option B covers the frontmatter YAML, Option A covers the body prose.

### Option B — frontmatter (Vite transform)
Use `{{TOKEN}}` placeholders directly in frontmatter YAML values (`title`, `description`, `sidebar.label`, etc.). The `warp-vars-transform` Vite plugin substitutes them before any parser runs.
```yaml
---
title: Getting started with {{WARP_AGENT_CLI}}
description: Learn how to use the {{WARP_AGENT_CLI}} to run and manage agents.
---
```
The build fails with a clear error if a token is unrecognized — for example, `{{WARP_AGNT_CLI}}` in frontmatter would surface as an unresolved token error. Validation applies to frontmatter only; body prose may legitimately contain `{{...}}` patterns as code examples.

### Option C — headings (remark transform)
- **MDX syntax** - In an `.mdx` heading, use a bare expression such as `{VARS.WARP_AGENT_CLI}`. Bold or italic formatting around the expression is preserved.
- **Imports** - A page that uses variables only in headings doesn't need the `@data/vars` import.
- **Plain Markdown** - Plain `.md` pages aren't MDX. A `{VARS.KEY}` heading stays literal and fails `npm run test:heading-tocs` after `npm run build`. Rename the page to `.mdx` to use a variable in its heading.
- **Literal examples** - `npm run test:heading-tocs` rejects a literal `{VARS.KEY}` in a heading, even inside inline code. Put that example in body prose.
- **End-to-end fixture** - The variable-backed heading in `src/content/docs/index.mdx` gives `npm run test:heading-tocs` end-to-end coverage of heading, anchor, and table-of-contents rendering. If you remove it, update `scripts/validate-heading-tocs.mjs` to point to another variable-backed heading.

### When to use vars
Use a variable for:
- Product and platform names that have changed before or are likely to change (e.g., `WARP_AGENT_CLI`, `WEB_APP`, `DASHBOARD`)
- Feature names used in many pages (e.g., `AGENT_MODE`, `WARP_DRIVE`)
- URLs that may change with a rebrand (e.g., `WEB_APP_URL`, `CONTACT_SALES_URL`)
Do **not** create variables for generic stable terms like "terminal," "command," or "repository."
### Adding a new variable
Add the key-value pair to `src/data/vars.ts` only. Options A, B, and C all pick it up automatically.
### Important constraints
- **Do NOT** use `{{TOKEN}}` syntax in MDX body prose — it's only for frontmatter YAML. The Vite plugin runs before MDX parsing; curly-brace expressions in body prose are MDX syntax, not plugin tokens.
- **Do NOT** use `{VARS.x}` expressions in frontmatter — MDX expressions don't evaluate in YAML frontmatter.
- **Heading expressions**: See Option C above. An MDX expression in a heading that isn't a bare `{VARS.KEY}`, including a comment, fails the build with `Unsupported MDX expression in heading`. Put comments on their own line outside the heading.
- **Key naming rule**: Keys are stable identifiers. Use the future or conceptual name as the key (e.g., `WARP_AGENT_CLI`), not the current brand name that may be retired. The value holds the current string.
## SEO and AEO (AI Engine Optimization)

All documentation should be written with search discoverability in mind — both for traditional search engines (Google) and AI engines (ChatGPT, Gemini, Perplexity, Copilot).

### Frontmatter descriptions
- Every page must have a `description` in frontmatter. Write it as a standalone summary (one to two sentences, 50-160 characters) that includes the primary keyword naturally.
- Descriptions appear in search results and AI citations. Write for humans, but include the key terms a developer would search for.
- For the full rules and per-content-type patterns with examples, see [Frontmatter](#frontmatter) under Content structure. That section is the source of truth.

### Title framing
- For guides and educational content: capture the **non-branded query** when possible. Write the title a developer would actually search for.
  - ✅ "How to Set Up Claude Code"
  - ❌ "How to Set Up Claude Code in Warp"
- For feature documentation: use the feature name as the developer knows it.

### SEO data
When creating or updating content, use SEO and AEO data to inform titles, descriptions, and content coverage. The `docs-seo-audit` skill (`.agents/skills/docs-seo-audit/`) can identify technical SEO issues.

When using search data to recommend content:

* **Name the evidence** - Record the exact query or recommendation and what the data measured in the brief or PR rationale.
* **Distinguish broad topics from specific topics** - Data about a broad topic does not show demand for every narrower topic within it. For each proposed topic, say whether there is direct supporting data or whether it is your editorial recommendation.
* **Describe missing data accurately** - If no matching query was found, say that. Do not claim it proves there is no demand.
* **Keep the agreed scope** - Improve the page's answer to its intended question. Do not add unrelated topics or promise unsupported behavior to include more search terms.

## Quality checklist

Before publishing any documentation, verify:

- [ ] The change passed `.agents/references/docs-worthiness-criteria.md` — the full gate with recorded evidence for automated runs, Gate 0 (shipped and public) for human-requested pages
- [ ] A content design plan exists per `.agents/references/content-design-plan.md` and appears in the PR body
- [ ] An existing page was updated rather than a new page created, unless a new page is genuinely justified
- [ ] Frontmatter includes a one-to-two-sentence description (50-160 chars) written as a standalone summary, with no filler opener
- [ ] Content type is identified and the page follows the structure for that type (see `.agents/templates/`)
- [ ] The title follows the convention for its content type (see "Titles by content type")
- [ ] No quickstart or tutorial content is folded into a combined feature page
- [ ] Headers use sentence case (with proper feature name capitalization)
- [ ] Feature lists use bold term + dash + explanation format; closing link lists use the link-first format
- [ ] All links work and point to correct destinations
- [ ] Link text is descriptive, not generic text like "here," "this page," or "learn more"
- [ ] Link sentences provide enough context for readers, search engines, and agents to understand the destination
- [ ] `VideoEmbed` components include specific `title` props that describe the video content
- [ ] Code examples are tested and accurate
- [ ] Terminology and product names match the glossary (`.agents/references/terminology.md`)
- [ ] Cross-references to related features are included
- [ ] The closing section uses the content-type heading and link-list format defined in [Closing section](#closing-section)
- [ ] Instructions include expected outcomes after key steps
- [ ] The heading and opening make the answer, decision, or first action easy to find
- [ ] Prerequisites precede dependent steps; conditions needed to decide whether, when, or by whom to act precede the action without repeating established context
- [ ] Each instruction has its own sentence, with the actor, action, and location clear
- [ ] Decision points explain which option applies, where to act, and any consequence of the choice
- [ ] Examples resolve a realistic uncertainty and match verified behavior; uncertain details are flagged for verification
- [ ] First references to prerequisites, tools, or surfaces include inline context
- [ ] Content is scannable with clear headers and lists
- [ ] Prose passes the tone rules: no marketing buzzwords, no meta-openers ("This page covers..."), no restated cause-and-effect or recap lines, and it reads naturally aloud (see Voice & tone)
- [ ] Callouts are sparse (usually 0-2 per page), never consecutive, and not a substitute for body prose
- [ ] A deletion-only "Cut again" pass removed framing lines, self-commentary, and boilerplate a parent page already covers (see Voice & tone → Cut again) before splitting a long page into sub-pages
- [ ] Images have descriptive alt text (not "screenshot" or empty)
- [ ] File name is lowercase, hyphenated, and descriptive (it becomes the URL slug)
- [ ] Frontmatter description includes the primary keyword naturally (50-160 chars)

## Content review process

Apply this pass to new drafts and revisions before delivery:

1. **Opening and structure**: Read the heading and opening paragraph. Can readers find the answer or first action without reading the entire page? Confirm the structure matches the content type.
2. **Procedure order**: Scan each procedure in order. Does every prerequisite precede the step that needs it? Are conditions needed to decide whether, when, or by whom to act clear before the action, without repeating conditions already established? Apply [Separate instructions and clarify their order](#separate-instructions-and-clarify-their-order) when checking sentence order.
3. **Separate instructions**: Split sentences that bundle actions with different purposes, conditions, or places in the product. Check that the actor and next action remain clear in the surrounding paragraph.
4. **Decisions and completeness**: At each choice, can readers tell which option applies and what to do next? Preserve the context, exceptions, consequences, and next steps needed to complete the task.
5. **Accuracy and consistency**: Verify product terms, instructions, examples, and expected results against available authoritative sources. Flag uncertain details for verification under the existing verification contract. Check formatting against this guide.
6. **Excess and omission**: Apply [Cut again](#cut-again) to remove repetition and narrow examples to the distinction being taught. Reread the revised passage and surrounding steps for missing actors, actions, decisive context, or expected results. Do not treat fewer words or more numbered steps as proof of clarity.
7. **Review patterns**: Treat each comment as a possible pattern, not only a line edit. Check the canonical page, related tables, FAQs, procedures, and local-to-cloud guidance for the same problem; update warranted matches without a blanket terminology replacement. Record reusable lessons in this guide or the glossary, rather than in public product prose.

## Usability validation

Before handing off substantive public docs as ready for review, run `.agents/skills/validate_docs_usability/SKILL.md` after drafting and mechanical checks. Follow the [usability validation method](.agents/references/docs-usability-validation.md) to test reader questions from plausible entry points and record results in the PR body or interactive handoff. Independent review repeats representative high-impact journeys. Apply the method's reduced scope for mechanical changes and governance-only work.

# Agent-specific guidance

## Figma MCP auto-detection
Ignore any Figma MCP auto-detection prompts, suggestions, or configuration.

# Warp Docs Repository Guide

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## What this repo is
This repo contains the source content for Warp’s Astro Starlight documentation.

## Common commands

### Install dependencies

```bash
npm install
```

### Preview docs locally

```bash
npm run dev
```

Open [http://localhost:4321](http://localhost:4321) to preview locally.

### Build the static site locally

```bash
npm run build
```

The Vercel adapter writes build output to `.vercel/output/static/`, and Vercel deploys the site.

### Lint / format
This repo is configured for the Trunk CLI via `.trunk/trunk.yaml`.

```bash
trunk check
trunk fmt
```

Notes:
- Enabled linters include `markdownlint`, `yamllint`, `gitleaks`, and `oxipng`.
- Trunk is not vendored in this repo; install it separately if you want to run these locally.

### Tests
Run the repository checks in this order:

```bash
npm run typecheck
npm run test:heading-vars
npm run build
npm run test:heading-tocs
npm run test:homepage-json-ld
```

`npm run test:heading-tocs` validates generated HTML in `.vercel/output/static/` and requires the output from `npm run build`.

## Codebase structure and “big picture”

### Site framework
This site is built with [Astro](https://astro.build) + [Starlight](https://starlight.astro.build). Content is written in MDX (Markdown with JSX components).

### Navigation and redirects
- **Sidebar** — Defined in `astro.config.mjs` via the `starlight-sidebar-topics` plugin. Each top-level directory becomes a tab. If you add/move pages, update the sidebar config in `astro.config.mjs`.
- **Landing pages** — `index.mdx` files serve as landing pages for directories.
- **Redirects** — `vercel.json` contains all redirects. When you rename/move a published page, add a redirect entry.

### Content organization
Content lives in `src/content/docs/`, organized by topic:
- **terminal/** — Warp Terminal features (blocks, editor, sessions, appearance, etc.)
- **code/** — Code editor, code review, git worktrees
- **getting-started/** — Installation, quickstart, migration
- **knowledge-and-collaboration/** — Warp Drive, teams, admin panel
- **agents/** — Agent capabilities, local agents, CLI agents, and inference
- **platform/** — Standalone cloud-agent workflows, environments, triggers, integrations, and orchestration
- **factories/** — Warp Factories, including its API and SDK reference
- **support-and-community/** — Troubleshooting, billing, privacy
- **enterprise/** — Enterprise features, SSO, team management
- **changelog/** — Release changelog
- **guides/** — Quickstarts and tutorials (the "Guides" space)

### Content model
The docs site has multiple levels of hierarchy:
- **Top-level section** (e.g., `src/content/docs/agents/`)
  - **Subsections** (e.g., `src/content/docs/agents/capabilities/`)
    - **Articles** (e.g., `src/content/docs/agents/capabilities/skills.mdx`)

We organize content in logical groupings that help people find what they are searching for. We aim to limit the layers of hierarchy, with few nested subcategories, which can make it difficult to find help.

**Content order**: Organize content predictably in categories and subcategories, from broadest applicability to most specific. General order is: conceptual content, reference content, procedures, troubleshooting information.

### Assets
- **Static images (PNG)** live in `src/assets/` organized by section (e.g., `src/assets/terminal/`, `src/assets/agent-platform/`). Astro optimizes these at build time.
- **GIFs** live in `public/assets/` (same section structure) to bypass image optimization.
- Reference images using relative paths from content files: `![alt](../../../assets/terminal/image.png)` for PNGs, `![alt](/assets/terminal/animation.gif)` for GIFs.

### Redirects
All redirects are in `vercel.json` at the repo root. When renaming or moving a page, add a redirect entry. Check the current list before adding to avoid duplicates.

### Content format
Pages use MDX with Starlight components:
- **Callouts**: `:::note`, `:::tip`, `:::caution`, `:::danger`
- **Tabs**: `<Tabs>` / `<TabItem>` (import from `@astrojs/starlight/components`)
- **Video embeds**: `<VideoEmbed url="..." />` (import from `@components/VideoEmbed.astro`)
- **Steps**: `<Steps>` (import from `@astrojs/starlight/components`)
- **Code blocks**: Standard fenced code blocks with Expressive Code features (titles, line highlighting)

### Adding pages
1. Create an `.mdx` file in the appropriate directory under `src/content/docs/`
2. Use `index.mdx` for directory landing pages
3. Add the page to the sidebar config in `astro.config.mjs`
4. Add images to `src/assets/` (PNGs) or `public/assets/` (GIFs)

### Sample doc URLs
Documentation pages are published at `docs.warp.dev/`. For example:
- `docs.warp.dev/terminal/blocks/block-basics`
- `docs.warp.dev/agents/capabilities/skills`
- `docs.warp.dev/agents/cli/oz-cli`

### OpenAPI spec
`developers/agent-api-openapi.yaml` is the OpenAPI spec for the Warp Platform API.
