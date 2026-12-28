# Reference writing examples

Use these examples alongside `AGENTS.md` and `.agents/rules/warp-positioning.md`.
They illustrate writing choices, not verified feature availability or approval
of every sentence on the source page. Reviewed November 10, 2026.

## Start with the reader's problem

Zach Lloyd's [Don't vibe code your software factory](https://www.warp.dev/blog/build-production-software-factory)
(November 4, 2026) starts with the limits of prompt-only factory setups, then
explains configuration, orchestration, and measurement through a Sentry workflow.
The mechanism answers a practical question before the component inventory.

For docs, write "Configure an automation to investigate new Sentry alerts,"
then name the trigger, receiving agent, and expected output. Do not start with
"Our orchestration layer offers a comprehensive set of capabilities."

## Explain ownership and a measurable decision

Zach Lloyd's [The Factory Stack](https://www.warp.dev/blog/the-factory-stack)
(September 5, 2026) connects definitions as code to versioning, testing, and
improvement. His [Tactics for rolling out software factories](https://www.warp.dev/blog/rolling-out-software-factories)
(October 15, 2026) makes shipped quality and customer impact the goal, rather
than automation or token consumption alone.

For docs, explain what a reader can configure and compare: "Compare two
configurations on the same tasks before changing the model used for that
workflow." Do not promise that changing a model will lower costs or raise quality.

## Show the mechanism with a bounded example

Ben Holmes's [Terraform for agents](https://www.warp.dev/blog/software-factory-as-code)
(September 30, 2026) explains what configuration files let people change before
walking through the files. His [7 core components for building a software factory](https://www.warp.dev/blog/7-ways-to-build-a-software-factory)
(October 29, 2026) ties shared configuration and benchmarks to the organization's
own work. These are Ben's articles, not examples of Zach's personal authorship.

For docs, define a resource in plain language, show one relevant example, then
link to its reference. Keep the default workflow a starting point rather than
the definition of every factory.

## Keep the infrastructure identity explicit

The [Factories landing page](https://www.warp.dev/factories) and
[Warp homepage](https://www.warp.dev/) lead with infrastructure, code-based
configuration, and measurement.

For docs, "Warp Factories provides infrastructure for building your own software
factory" establishes the relationship. "A factory is a team of cloud agents"
does not. "The foreman routes the request" is a precise description of a role,
not a reason to describe agents as employees or teammates.

## Adapt the writing to documentation

Borrow plain statements, explicit reasoning, concrete examples, and attention
to tradeoffs. Do not impersonate an author, invent customer conversations, or
copy first-person anecdotes, launch slogans, predictions, and calls to buy.
Procedures need actions and observable results; references need exact lookup
information, not a story.

Some source pages contain broad compatibility, data-location, automatic-scoring,
or savings claims, and some retain product or staffing metaphors. Those do not
override the positioning rule or prove technical behavior. Verify a factual
claim against its owning technical source and deployed scope, not a blog.

## Teach enough, not everything

These pairs come from [docs PR #1099](https://github.com/warpdotdev/docs/pull/1099).
They show editorial decisions, not new evidence of product availability. The
first three compare the revision HYC reviewed with the accepted edits, not an
untouched generated draft. The fourth compares the initial teaching draft with
the later revision after requester feedback. All excerpts are verbatim.

### Delete an example that repeats its surroundings

Before, in [the reviewed workers page](https://github.com/warpdotdev/docs/blob/69ac9e62cd5d7fe9a94bf67180a86a6c392a71ae/src/content/docs/factories/factory-agents.mdx):

> For example, you ask “What's the status of the pull request?” while an implementation worker builds a change. The foreman handles the status question and relays any new decision to that worker. This keeps status exchanges with the foreman and implementation context with the assigned worker.

After: delete the paragraph. The [final workers page](https://github.com/warpdotdev/docs/blob/fdb19ec752da672eb31a925d7cef9db6409597d6/src/content/docs/factories/factory-agents.mdx) retains:

> The foreman relays a worker's questions to you and sends your answers back to that worker. Follow-ups and revisions continue the worker's existing conversation, retaining the findings, branch, and PR.

The retained explanation already answers what happens to follow-ups. The extra
example adds context-management narration, not a new choice or result.

### Keep the distinction, narrow the example

Before, in [the reviewed stages page](https://github.com/warpdotdev/docs/blob/69ac9e62cd5d7fe9a94bf67180a86a6c392a71ae/src/content/docs/factories/blueprints/stages.mdx):

> For example, a request to “add a way to expand or collapse all folders” leaves several behavior choices open. The worker can research the existing folder-tree code, but needs the requester to resolve these questions before implementation:
>
> * Should the action live in the sidebar or the application menu?
> * Should it affect every folder or only a selected subtree?
> * Should the open file's folder stay expanded when other folders collapse?

After, in [the final stages page](https://github.com/warpdotdev/docs/blob/fdb19ec752da672eb31a925d7cef9db6409597d6/src/content/docs/factories/blueprints/stages.mdx):

> For example, a request to “expand or collapse all folders” leaves the scope undefined. The worker can research the existing folder-tree code, but must ask the requester whether the action affects every folder or only a selected subtree.

One unresolved choice demonstrates research versus requester decisions. This is
not a rule limiting every example to one question; retain more when the reader's
task depends on them.

### Compress without losing an action

Before, in [the reviewed improvement loop](https://github.com/warpdotdev/docs/blob/69ac9e62cd5d7fe9a94bf67180a86a6c392a71ae/src/content/docs/factories/measure-and-improve.mdx):

> **Prepare one proposed change.** Change the setting or instruction responsible for the confirmed problem. For the startup example, add the missing build command to the skill. Keep unrelated settings unchanged. Do not apply the change to the shared workflow yet.

After, the corresponding [combined preparation and benchmark step](https://github.com/warpdotdev/docs/blob/fdb19ec752da672eb31a925d7cef9db6409597d6/src/content/docs/factories/measure-and-improve.mdx) opens:

> **Prepare and benchmark a change.** Address one confirmed cause, keeping unrelated settings unchanged.

The rest of that step retains comparison before application, the same tasks and
criteria, repeated trials, and quality, completion, and cost checks. The edit
removes another retelling of the startup example, not the preparation action.
Judge the complete step, not this opening in isolation.

### Add the fact that explains a failure

Before, in [the initial teaching draft](https://github.com/warpdotdev/docs/blob/943cc76fb496613304eb522ce4d208c9751d7169/src/content/docs/factories/factory-skills.mdx):

> A useful skill records what another run needs to do differently, not only that the last run failed. For example, a verifier cannot start an app because a shared UI package has no build output. Once the run establishes that missing prerequisite, the correction belongs in the startup skill, not in every future request.

After, in [the final skills page](https://github.com/warpdotdev/docs/blob/fdb19ec752da672eb31a925d7cef9db6409597d6/src/content/docs/factories/factory-skills.mdx):

> A failed run can reveal a missing instruction in a skill. For example, a startup skill tells the worker to launch an app but omits a command to build a UI package the app depends on. The worker follows the instructions, but the app fails to start.

The decisive fact is the omitted instruction. Without it, readers cannot tell
why to change the skill instead of fixing the application or environment. The
final procedure also distinguishes manually testing the instructions, applying
the approved skill change, and checking a new factory run. Shortening must
preserve those actions and their order.

## Calibrate changes to the guidance

Use the [authoring calibration protocol](../skills/draft_docs/evals/README.md)
for these editing cases and an unfamiliar, less-coached transfer case. Compare identical
inputs under baseline and candidate guidance. Score required understanding
separately from word count, and assess context loading separately from writing
quality. Examples taught here are known cases, not held-out evidence.
