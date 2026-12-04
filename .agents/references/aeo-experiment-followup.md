# AEO experiment maintenance
Experimental copy never takes precedence over accurate, useful documentation. Docs humans decide whether to keep, revise, stop, or extend a treatment.

## Source protection and human overrides
`scripts/aeo-answer-openings.json` lists active treatments. The scoped CI check considers registered-page changes and registry or guard-policy changes. Unrelated PRs receive a successful not-applicable result. Dates warn; passing a checkpoint never causes a repository-wide build failure.

An authorized Docs human must approve the current PR head when a registry entry is added, updated, or retired, or when guard policy changes. Authorization comes from the existing reviewer list at the PR's trusted base revision, not a PR-modified copy. This change does not add reviewers to that list.

To intentionally change protected wording without changing the registry, an authorized Docs human must submit an **approving GitHub review** on the current head with:

```text
AEO experiment override: AR-20261125-5
Reason: Replace the experimental wording because it is inaccurate; the replacement is verified in this PR.
```

Replace the experiment identifier and reason with the affected experiment and actual decision. Separate several identifiers with commas. An ordinary approval without this statement does not waive a treatment failure. A label, bot review, stale-head approval, dismissed approval, unauthorized reviewer, or statement in the PR body is not an override.

After the approval, rerun the PR's CI from its GitHub Actions run. CI reads the current reviews from GitHub. A new commit requires a new approval. The override applies only to the named source-treatment failure; it does not waive malformed configuration, MDX parse errors, other tests, or branch-protection requirements. Prefer deliberate registry retirement once an experiment is judged rather than repeated exceptions.

The blocking guard is PR-scoped. Pushes to main do not re-fail a human-approved exception after a squash merge changes its SHA. `npm run test:aeo-openings` remains an optional standalone audit of all active entries; the scheduled review separately checks production.

## Review checkpoints
The quickstart experiment `AR-20261125-5` belongs to `rachaelrenk` and is tracked in [issue #1170](https://github.com/warpdotdev/docs/issues/1170). Its first review is December 12, 2026; its follow-up is December 27, 2026. Dates use UTC.

The daily GitHub workflow runs at 09:00 UTC after this configuration merges to main. It compares dates without an agent or model call. It posts only to the tracking issue, not Slack: one upcoming reminder during the seven-day lead-in, one due-day reminder, then at most one overdue reminder per seven-day bucket for each unacknowledged checkpoint. Reminders due in the same run are combined into at most one comment per tracking issue, including when several experiments share that issue. Each checkpoint keeps its own acknowledgment and deduplication marker. Workflow concurrency and markers prevent duplicate posts on retries, including a lost response after a successful write. API failures fail this separate reminder run; they do not fail unrelated PRs.

To acknowledge one checkpoint, an authorized Docs human comments on the tracking issue:

```text
AEO checkpoint completed: AR-20261125-5/first-review/2026-12-12
Reason: Reviewed the complete window; continue observation to the existing December 27 follow-up because the prompt mix is not yet comparable.
```

Use `follow-up/2026-12-27` for the second checkpoint. State the actual decision and evidence. Acknowledgment stops reminders for that checkpoint, not source protection. Closing the tracking issue stops all reminders without automatically retiring the registry entry.

## Weekly AEO automation
The existing weekly automation must read the current main registry and this reference before selecting new experiments. Until these files merge, report setup-pending rather than inventing state. Do not create a duplicate weekly schedule or daily cloud agent.

For each active experiment:

1. Read the tracking issue and honor human decisions and closure. Verify current production text separately from Git source.
2. Inspect Peec's stored content versions and dates. A Peec snapshot proves what Peec stored, not every answer engine's cache refresh.
3. Query fresh data using the registry's model channel, URL, dates, and metric definition. Match the prompt cohort where possible. Include exact counts, window, scope, and limits. Missing access or data is not zero activity.
4. Append one evidence update per run to the existing issue, including a run link and last successful measurement. Deduplicate retries with an experiment/run marker. Preserve the existing automation's reporting destination and report collection or posting failures there.
5. Propose keep-and-retire, revise/revert, or extend-with-reason. Ask the Docs owner to decide. Do not auto-extend dates, remove protection, close the experiment, approve, or merge.

For the quickstart, the historical ChatGPT baseline is six citations across 49 retrievals for November 11–24, 2026. Peec captured the treatment on November 28 at 06:20 UTC. A complete-day first comparison can use November 29–December 12. That window is not complete until December 13 UTC at the earliest, and Peec reporting may lag further. Keep December 12 as the review/readiness checkpoint; report incomplete data rather than forcing a conclusion. Merging the guard does not restart the experiment.

Peec's `citation_count / retrieval_count` means citations per retrieving chat, not necessarily the percentage of chats citing the page. The original target of 0.35 is a hypothesis, not an automatic success rule. Consider cohort differences, model changes, data volume, and other site changes before attributing an improvement.
