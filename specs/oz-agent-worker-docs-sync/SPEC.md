# Extend `warp-server` docs sync to `warpdotdev/oz-agent-worker`

## Summary

Keep Warp's self-hosted worker documentation in `warpdotdev/docs` (`src/content/docs/factories/self-hosting/`) synchronized with `warpdotdev/oz-agent-worker` releases. Reuse the release-triggered `octo-sts` dispatch pattern from `warpdotdev/warp-server` and the Oz cloud agent workflow pattern from `warpdotdev/docs/.github/workflows/release-docs-update.yml`, paired with a deterministic surface extractor for Go CLI flags, YAML config keys, environment variables, and Helm values.

Issue: `warpdotdev/docs#1212`
Reference alignment PR: `warpdotdev/docs#1172`

## Technical design

### How the existing `warp-server` sync works today

- **Trigger:** `warp-server/.github/workflows/deploy_release_candidate.yml` calls `warp-server/.github/workflows/sync_public_openapi_to_docs.yml` via `workflow_call` on every release candidate deploy from `develop` (plus manual `workflow_dispatch`).
- **Authentication:** The `publish` job calls `octo-sts/action@f603d3be9d8dd9871a265776e625a27b00effe05` (`v1.1.1`) against `docs/.github/chainguard/warp-server-docs-sync.sts.yaml` (`contents: write`, `pull_requests: write`).
- **Change detection and delivery:** The `generate` job builds `agent-api-openapi.yaml`. The `publish` job copies it into `warpdotdev/docs` at `developers/agent-api-openapi.yaml`, checks `git diff --quiet`, force-pushes to the standing branch `automation/sync-agent-api-spec`, and creates or updates the PR `Sync agent API spec`.
- **Failure alerting:** The `notify` job posts to Slack only when `generate` or `publish` fails and `SERVER_SLACK_WEBHOOK_URL` is set.
- **Traced run:** `https://github.com/warpdotdev/warp-server/actions/runs/48571193087` (`2026-12-10T14:43:03Z`) opened `https://github.com/warpdotdev/docs/pull/1203` (merged `2026-12-10T22:57:41Z`).
- **Why a raw file copy is insufficient for `oz-agent-worker`:** `oz-agent-worker` does not generate `reference.mdx` from code. Changes such as `warpdotdev/docs#1172` require updating prose, defaults, CLI-vs-YAML precedence rules (`mergeConfig` in `main.go`), and backend guides (`managed-docker.mdx`, `managed-kubernetes.mdx`).

### Proposed end-to-end data flow

1. A commit merges to `warpdotdev/oz-agent-worker` `main` and triggers `.github/workflows/create_release.yml`.
2. After the `release` job publishes the tag, a new `sync-docs` job calls `./.github/workflows/sync_docs.yml` (parallel to `update-homebrew-formula`).
3. `oz-agent-worker/.github/workflows/sync_docs.yml` resolves the commit range (`base_commit..source_commit`) using the previous `v*` release tag (or explicit `workflow_dispatch` inputs).
4. A fast path filter checks whether any changed file in `base_commit..source_commit` matches user-facing source paths:
   - `main.go`
   - `internal/config/**`
   - `internal/worker/**` (excluding `*_test.go`)
   - `charts/oz-agent-worker/**`
   - `docs/**`
   - `README.md`
   If no matching file changed (and the run was not forced via `workflow_dispatch`), the workflow exits as a no-op without minting a token or dispatching to `warpdotdev/docs`.
5. When matching files changed, `sync_docs.yml` mints a scoped GitHub token via `octo-sts/action@f603d3be9d8dd9871a265776e625a27b00effe05` using `scope: warpdotdev/docs` and `identity: oz-agent-worker-docs-sync`, then posts a `repository_dispatch` event of type `oz-agent-worker-docs-sync` to `warpdotdev/docs`.
6. `warpdotdev/docs/.github/workflows/sync-oz-agent-worker-docs.yml` receives `repository_dispatch` (or `workflow_dispatch`), validates all inputs against strict regex allowlists, and invokes `oz agent run-cloud` with the `warpdotdev/docs:sync_worker_docs` skill.
7. The cloud agent clones `warpdotdev/oz-agent-worker` (public repo), runs the deterministic surface extractor `.agents/skills/sync_worker_docs/scripts/extract_worker_surfaces.py` across `base_commit..source_commit`, and inspects the git diff and in-repo `docs/`.
8. If user-facing docs need updates, the agent edits the relevant pages under `src/content/docs/factories/self-hosting/`, updates `.agents/skills/sync_worker_docs/references/last_synced_commit.json`, runs docs validation (`npm run build` and `style_lint.py --changed`), pushes to the standing branch `automation/sync-oz-agent-worker-docs`, and opens or updates a single draft PR against `warpdotdev/docs` `main`.
9. If no user-facing documentation change is needed, the agent records a no-op result and opens no PR.
10. After the Oz run succeeds, the workflow optionally requests at most one human reviewer (the single human commit/PR author from `oz-agent-worker`, following the add-once and never-re-add-removed-reviewer policy in `docs/.github/workflows/release-docs-update.yml:209-288`).
11. If the workflow fails and a Slack webhook secret is configured, a `notify` job posts a failure alert (mirroring `warp-server/.github/workflows/sync_public_openapi_to_docs.yml:190-220`).

### Files to create and modify in `warpdotdev/docs`

1. **`.github/chainguard/oz-agent-worker-docs-sync.sts.yaml`** (new)
   - Trust policy modeled on `docs/.github/chainguard/channel-versions-dispatch.sts.yaml` and `docs/.github/chainguard/warp-internal-dispatch.sts.yaml`:
   ```yaml
   issuer: https://token.actions.githubusercontent.com
   subject: repo:warpdotdev/oz-agent-worker:ref:refs/heads/main
   claim_pattern:
     job_workflow_ref: warpdotdev/oz-agent-worker/\.github/workflows/sync_docs\.yml@refs/heads/main
   permissions:
     contents: write
   ```
   - `contents: write` is the minimal permission required by GitHub's `POST /repos/warpdotdev/docs/dispatches` API.

2. **`.github/workflows/sync-oz-agent-worker-docs.yml`** (new)
   - Triggers:
     - `repository_dispatch` with `types: [oz-agent-worker-docs-sync]`
     - `workflow_dispatch` with inputs:
       - `source_ref` (string, default `main`): tag, branch, or commit SHA in `warpdotdev/oz-agent-worker` to sync to.
       - `base_ref` (string, optional): baseline tag or commit SHA; when omitted, the skill reads `.agents/skills/sync_worker_docs/references/last_synced_commit.json`.
       - `create_draft_pr` (boolean, default `true`): open new PRs as drafts.
   - Concurrency: `group: sync-oz-agent-worker-docs`, `cancel-in-progress: false` (serializes updates to the standing branch).
   - Input validation: validate `source_ref`, `base_ref`, and `source_commit` against `^[A-Za-z0-9._/@-]{1,100}$` before passing them into the Oz prompt (same pattern as `docs/.github/workflows/release-docs-update.yml:74-98`).
   - Agent dispatch: install Oz CLI, run `oz agent run-cloud --environment <ENV_ID> --skill warpdotdev/docs:sync_worker_docs --prompt "$(cat /tmp/oz_prompt.txt)"`, and poll `oz run get "$RUN_ID"` until completion (same pattern as `docs/.github/workflows/release-docs-update.yml:112-207`).
   - Reviewer step: if a PR was opened or updated and `pr_authors` contains exactly one non-bot GitHub login, apply the add-once / never-re-add-removed-reviewer logic from `docs/.github/workflows/release-docs-update.yml:213-288`.
   - Failure notification job: mirror `warp-server/.github/workflows/sync_public_openapi_to_docs.yml:190-220` using an optional `DOCS_SYNC_SLACK_WEBHOOK_URL` secret.

3. **`.agents/skills/sync_worker_docs/SKILL.md`** (new)
   - Self-contained skill instructions for syncing `warpdotdev/oz-agent-worker` to `src/content/docs/factories/self-hosting/`.
   - Source of truth order:
     1. Go implementation (`main.go`, `internal/config/config.go`, `internal/worker/*.go`)
     2. Helm chart (`charts/oz-agent-worker/values.yaml`, `charts/oz-agent-worker/templates/configmap.yaml`)
     3. In-repo docs (`README.md`, `docs/configuration.md`, `docs/helm.md`, `docs/images.md`, `docs/monitoring.md`, `docs/standby-sandboxes.md`, `docs/backends/**`, `docs/examples/**`)
   - Target pages: any page under `src/content/docs/factories/self-hosting/`, with `reference.mdx` as the primary target for CLI flags, YAML keys, environment variables, defaults, and precedence rules, and backend pages (`managed-docker.mdx`, `managed-kubernetes.mdx`, `managed-direct.mdx`, `monitoring.mdx`, etc.) updated when backend-specific behavior, RBAC, volumes, or Helm values change.
   - Required checks before pushing:
     - `python3 .agents/skills/style_lint/style_lint.py --changed`
     - `npm run build`
   - Standing branch contract:
     - Branch name: `automation/sync-oz-agent-worker-docs`.
     - If an open PR exists for `automation/sync-oz-agent-worker-docs`, check out that branch, merge or rebase onto `origin/main` cleanly (or re-apply on `origin/main` preserving unmerged changes), update the PR title/body to include the full synced commit range, and push.
     - If no open PR exists, branch off `origin/main`, commit, push, and open a PR (draft when `create_draft_pr=true`) with the `factory:docs-factory` label and a summary of synced `oz-agent-worker` commits and changed surfaces.

4. **`.agents/skills/sync_worker_docs/scripts/extract_worker_surfaces.py`** (new)
   - Stdlib-only Python 3.12 script with two subcommands:
     - `extract --repo <path> [--ref <git-ref>]` — extracts a normalized JSON surface inventory from a git ref (using `git show` or a worktree/checkout):
       - **CLI flags:** Kong struct fields and tags (`name`, `help`, `default`, `enum`, `env`, `hidden`, `required`, `short`) from `main.go` (`CLI` struct).
       - **YAML config keys:** Go struct fields with `yaml:"..."` tags and `validate:"..."` tags from `internal/config/config.go` (preserving nested struct paths such as `kubernetes.task_volume.paths`).
       - **Environment variables:** Kong `env:"..."` tags in `main.go` plus `os.Getenv("...")` / `os.LookupEnv("...")` string literals across `main.go` and `internal/`.
       - **Helm values:** Top-level and nested keys from `charts/oz-agent-worker/values.yaml`.
     - `diff --repo <path> --base <base-ref> --head <head-ref> [--output <json-path>]` — outputs:
       - `added`, `removed`, and `changed` entries per surface category (`cli_flags`, `yaml_keys`, `env_vars`, `helm_values`).
       - `changed_doc_relevant_files`: non-test Go, Helm, and in-repo doc files modified in `base..head` (so behavioral/precedence changes with zero schema diff are still surfaced to the agent).
       - Sanity guard: exits with code 2 if any extractor returns zero items on a valid checkout (preventing silent parser rot).

5. **`.agents/skills/sync_worker_docs/scripts/test_extract_worker_surfaces.py`** (new)
   - Stdlib `unittest` suite testing:
     - Kong CLI flag parsing (including `env`, `default`, `enum`, `hidden`).
     - Nested YAML struct tag parsing from `internal/config/config.go`.
     - `os.Getenv` / `os.LookupEnv` extraction.
     - Helm `values.yaml` key extraction.
     - Diff output (`added`, `removed`, `changed`, `changed_doc_relevant_files`) and exit-code-2 sanity guard.
     - Real regression fixture test against `oz-agent-worker#194` (`8ec9a77fddf59eba069af0f0e91e4c76f63685f2~1..8ec9a77fddf59eba069af0f0e91e4c76f63685f2`) and `oz-agent-worker#190` (`315546a12479b184c048135593d518dc785f1826~1..315546a12479b184c048135593d518dc785f1826`) when a local `oz-agent-worker` checkout is provided (skipping cleanly when offline/absent, matching `test_audit_docs.py`).

6. **`.agents/skills/sync_worker_docs/references/last_synced_commit.json`** (new)
   - Tracks the last synced `oz-agent-worker` commit SHA and release tag:
   ```json
   {
     "repo": "warpdotdev/oz-agent-worker",
     "commit": "<sha-of-main-aligned-with-docs-1172>",
     "ref": "<tag-or-main>",
     "updated_at": "<iso8601-utc>"
   }
   ```

### Files to create and modify in `warpdotdev/oz-agent-worker` (companion PR)

1. **`.github/workflows/sync_docs.yml`** (new)
   - Triggers: `workflow_call` (inputs: `release_tag`, `source_commit`, `base_ref` optional) and `workflow_dispatch` (inputs: `source_ref`, `base_ref`, `force_dispatch` boolean default `false`).
   - Permissions: `contents: read`, `id-token: write`.
   - Steps:
     1. Checkout `oz-agent-worker` (`fetch-depth: 0`, `fetch-tags: true`).
     2. Resolve `base_commit` (previous `v*` tag before `source_commit`, or explicit `base_ref`) and run path filter over `git diff --name-only "$BASE_COMMIT" "$SOURCE_COMMIT"`.
     3. If relevant paths changed (or `force_dispatch == true`):
        - Resolve unique non-bot commit/PR authors in `base_commit..source_commit`.
        - Mint token via `octo-sts/action@f603d3be9d8dd9871a265776e625a27b00effe05` (`scope: warpdotdev/docs`, `identity: oz-agent-worker-docs-sync`).
        - Dispatch `POST /repos/warpdotdev/docs/dispatches` with `event_type: "oz-agent-worker-docs-sync"` and `client_payload`:
          ```json
          {
            "source_ref": "<release_tag>",
            "source_commit": "<sha>",
            "base_commit": "<prev_sha>",
            "pr_authors": "<comma-separated-logins>",
            "create_draft_pr": "true"
          }
          ```

2. **`.github/workflows/create_release.yml`** (modify)
   - Add a `sync-docs` job after `release` (parallel to `update-homebrew-formula` at lines 59-65):
   ```yaml
     sync-docs:
       needs: [generate-tag, release]
       permissions:
         contents: read
         id-token: write
       uses: ./.github/workflows/sync_docs.yml
       with:
         release_tag: ${{ needs.generate-tag.outputs.tag_name }}
         source_commit: ${{ github.sha }}
   ```

### Activation and manual prerequisites

Document these exact steps in the PR description if any cannot be executed from the implementation sandbox:
1. **Merge order:** Merge the `warpdotdev/docs` PR (containing `.github/chainguard/oz-agent-worker-docs-sync.sts.yaml` and `.github/workflows/sync-oz-agent-worker-docs.yml`) to `main` **before** merging the `warpdotdev/oz-agent-worker` PR, because Octo STS reads trust policies from the target repository's default branch.
2. **GitHub Actions secret (`WARP_API_KEY`):** Verify `WARP_API_KEY` is present in `warpdotdev/docs` -> Settings -> Secrets and variables -> Actions (already used by `.github/workflows/release-docs-update.yml`).
3. **Oz cloud environment:** Verify the Oz environment ID referenced in `.github/workflows/sync-oz-agent-worker-docs.yml` (`Da24V6PPnpdMlmfkppRb1i`, or a dedicated environment if preferred) can clone public `https://github.com/warpdotdev/oz-agent-worker.git` and push branches / open PRs in `warpdotdev/docs`.
4. **Optional failure alerts:** Add `DOCS_SYNC_SLACK_WEBHOOK_URL` in `warpdotdev/docs` -> Settings -> Secrets and variables -> Actions if Slack failure notifications are desired.

## Decisions

### Decision 1: Event-driven release dispatch vs. Docs Factory scheduled drift-watch
- **Option A — Release-triggered GitHub Action (`octo-sts` + `repository_dispatch`) + Oz cloud agent (Winner):**
  - *Advantages:* Reuses Ben Navetta's `warp-server` release-time trigger + `octo-sts` authentication and `docs`'s existing `release-docs-update.yml` Oz dispatch pattern; delivers immediate per-release updates with exact commit ranges; does not add `oz-agent-worker` checkouts to every Docs Factory sandbox.
  - *Disadvantages:* Requires a companion PR in `warpdotdev/oz-agent-worker` and relies on `WARP_API_KEY` + an Oz environment in `warpdotdev/docs`.
- **Option B — Docs Factory scheduled drift-watch (`docs-factory-config/factory.yaml`):**
  - *Advantages:* Requires no workflow changes in `oz-agent-worker`; naturally batches multiple pushes to `main`.
  - *Disadvantages:* Diverges from the `warp-server` release-triggered approach requested by the user; introduces scheduled lag; adds another repo checkout to all Docs Factory sandboxes.
- **Why Option A won:** Directly satisfies the request to follow `warp-server`'s approach and reuse existing setup. Standing-branch updates + path pre-filtering eliminate the rapid-push noise concern, and keeping the skill/extractor in `warpdotdev/docs/.agents/skills/sync_worker_docs/` allows a scheduled trigger to be added later with zero rework.

### Decision 2: Hybrid deterministic surface extractor + agent review vs. agent-only diff inspection
- **Option A — Hybrid deterministic extractor + Oz agent (Winner):**
  - *Advantages:* Guarantees zero missed CLI flags, YAML config keys, env vars, or Helm values via unit-tested Go/YAML parsing, while the agent interprets behavioral changes (e.g., CLI-vs-YAML precedence, Kubernetes RBAC/volume semantics) and writes accurate MDX prose.
  - *Disadvantages:* Adds a small Python script (~200–300 lines) and unit tests to maintain.
- **Option B — Agent-only git diff inspection:**
  - *Advantages:* Fewer files to maintain.
  - *Disadvantages:* Prone to missing subtle struct-tag additions, defaults, or env var renames across multi-file diffs, and harder to verify deterministically in CI.
- **Why Option A won:** Deterministic extraction gives repeatable, CI-verifiable coverage for the exact surfaces named in the request (CLI flags, YAML keys, env vars, Helm values), while keeping prose and precedence rules in the agent layer.

## Assumptions

The requester replied "let's go for it" without answering the 4 interview questions individually. Each choice below is recorded as an explicit assumption and is subject to adjustment during spec approval:

- **Assumption 1 (Architecture & trigger):** Use Option A — release-triggered `octo-sts` `repository_dispatch` from `oz-agent-worker` (`create_release.yml` -> `sync_docs.yml`) to `warpdotdev/docs` (`sync-oz-agent-worker-docs.yml` -> Oz cloud agent), with a path pre-filter to skip non-doc-impacting commits.
- **Assumption 2 (Target docs scope):** Allow the sync to update any page under `src/content/docs/factories/self-hosting/` (with `reference.mdx` as the primary reference), matching the 3-page scope of `warpdotdev/docs#1172` (`reference.mdx`, `managed-docker.mdx`, `managed-kubernetes.mdx`).
- **Assumption 3 (PR lifecycle, reviewer & notifications):** Use one standing branch (`automation/sync-oz-agent-worker-docs`) and one open PR updated in place until merged; open new PRs as drafts by default (`create_draft_pr: true`); request at most one human reviewer only when a single non-bot author resolves from the worker commit range; notify Slack only on workflow failure when a webhook secret is configured.
- **Assumption 4 (Change detection):** Pair the Oz cloud agent with a stdlib-only Python surface extractor (`extract_worker_surfaces.py`) for CLI flags, YAML keys, env vars, and Helm values rather than relying on agent-only git-diff inspection.

## Out of scope

- **Replacing `warp-server`'s deterministic OpenAPI sync:** `warp-server/.github/workflows/sync_public_openapi_to_docs.yml` stays unchanged.
- **Adding `oz-agent-worker` to `docs-factory-config/factory.yaml` or `missing_docs/scripts/audit_docs.py`:** Deferred unless the team later wants scheduled drift-watch in addition to release-triggered sync.
- **Auto-merging worker docs PRs:** Prose and behavioral edits always require human review before merge.
- **Generating `reference.mdx` automatically from Go code in `oz-agent-worker`:** Deferred; `reference.mdx` remains hand-structured MDX maintained by the sync skill.

## Validation criteria

Implementation is complete when every check below passes and its output is recorded in the PR description:

1. **Unit tests for the deterministic surface extractor pass:**
   ```bash
   python3 .agents/skills/sync_worker_docs/scripts/test_extract_worker_surfaces.py
   ```
2. **Real-change detection check against `oz-agent-worker#194` (`8ec9a77fddf59eba069af0f0e91e4c76f63685f2`) and `oz-agent-worker#190` (`315546a12479b184c048135593d518dc785f1826`):**
   - Run `extract_worker_surfaces.py diff` against a local clone of `warpdotdev/oz-agent-worker` for `#194` (`8ec9a77fddf59eba069af0f0e91e4c76f63685f2~1..8ec9a77fddf59eba069af0f0e91e4c76f63685f2`) and `#190` (`315546a12479b184c048135593d518dc785f1826~1..315546a12479b184c048135593d518dc785f1826`).
   - Confirm the JSON output detects the added/changed CLI flags, YAML keys, and Helm values from each PR and lists the modified Go/Helm/doc files.
3. **End-to-end dry-run verification of the sync skill against a real worker change:**
   - Run the sync skill procedure on a temporary branch (or pre-`#1172` snapshot of `src/content/docs/factories/self-hosting/`) using `oz-agent-worker#194` or `#190`, and verify that the skill identifies the right target page(s) (`reference.mdx` and `managed-kubernetes.mdx`) and produces accurate updates without modifying unrelated pages.
4. **No-op / path-filter check:**
   - Verify that a test-only or CI-only commit range in `oz-agent-worker` triggers the path filter skip (no dispatch).
5. **Workflow & STS YAML validation:**
   - Validate syntax of `.github/chainguard/oz-agent-worker-docs-sync.sts.yaml`, `docs/.github/workflows/sync-oz-agent-worker-docs.yml`, `oz-agent-worker/.github/workflows/sync_docs.yml`, and `oz-agent-worker/.github/workflows/create_release.yml` (YAML parse + `actionlint` if installed).
6. **Docs repository CI checks pass on the `warpdotdev/docs` PR:**
   - `python3 .agents/skills/style_lint/style_lint.py --changed`
   - `npm run build` (and `npm run typecheck`)
7. **Activation checklist documented:**
   - PR description explicitly lists every remaining manual/permission step and exact Settings URL/path required to activate the live sync after merge.
