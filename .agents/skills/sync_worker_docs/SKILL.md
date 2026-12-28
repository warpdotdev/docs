---
name: sync_worker_docs
description: Sync public self-hosted worker documentation in warpdotdev/docs from warpdotdev/oz-agent-worker changes using the deterministic surface extractor and git diff review.
---

# Sync `oz-agent-worker` docs

Keep Warp's self-hosted worker documentation under `src/content/docs/factories/self-hosting/` aligned with `warpdotdev/oz-agent-worker`.

## Source of truth order

When sources disagree, follow this order:

1. **Go implementation**: `main.go`, `internal/config/config.go`, `internal/worker/*.go`, `internal/metrics/*.go`, `internal/tasktelemetry/**/*.go`
2. **Helm chart**: `charts/oz-agent-worker/values.yaml`, `charts/oz-agent-worker/templates/configmap.yaml`, `charts/oz-agent-worker/templates/rbac.yaml`
3. **In-repo docs**: `README.md`, `docs/configuration.md`, `docs/helm.md`, `docs/images.md`, `docs/monitoring.md`, `docs/standby-sandboxes.md`, `docs/backends/**`, `docs/examples/**`

## Target pages

Update only pages under `src/content/docs/factories/self-hosting/` affected by the worker change:

- `reference.mdx` — primary target for CLI flags, YAML configuration keys, environment variables, defaults, validation rules, and CLI-vs-YAML precedence (`mergeConfig` in `main.go`).
- `managed-kubernetes.mdx` — Kubernetes backend behavior, RBAC permissions, task volumes, PodTemplate, preflight, and Helm values.
- `managed-docker.mdx` — Docker backend behavior, volume mounts, image pull policy, sidecars, and container configuration.
- `managed-direct.mdx` — direct backend behavior, workspace root, target dir, setup/teardown hooks, and host environment inheritance.
- `monitoring.mdx` — OpenTelemetry metrics, tracing, Prometheus scrape configuration, and Helm `metrics.*` values.
- Other pages under `src/content/docs/factories/self-hosting/` (`quickstart.mdx`, `data-storage.mdx`, `security-and-networking.mdx`, `troubleshooting.mdx`, `external-orchestrators.mdx`, `direct-monorepo-worktrees.mdx`, `private-container-registry.mdx`, `index.mdx`) only when the worker diff changes behavior documented there.

Follow `AGENTS.md` and `.agents/references/compliance-claims-policy.md` for every documentation edit. Do not edit files outside `src/content/docs/factories/self-hosting/` and `.agents/skills/sync_worker_docs/references/last_synced_commit.json`.

## Procedure

1. **Prepare the standing branch first.**
   - Standing branch: `automation/sync-oz-agent-worker-docs`.
   - Check for an existing open PR before reading the checkpoint or making any edits:
     ```bash
     PR_NUMBER=$(GH_PAGER=cat gh pr list \
       --repo warpdotdev/docs \
       --base main \
       --head automation/sync-oz-agent-worker-docs \
       --state open \
       --limit 1 \
       --json number \
       --jq '.[0].number // empty')
     ```
   - **If an open PR exists:** fetch `origin/main` and `origin/automation/sync-oz-agent-worker-docs`, check out `automation/sync-oz-agent-worker-docs`, and merge `origin/main` cleanly so all unmerged sync edits and the branch's `last_synced_commit.json` checkpoint are preserved:
     ```bash
     git fetch origin main automation/sync-oz-agent-worker-docs
     git checkout -B automation/sync-oz-agent-worker-docs origin/automation/sync-oz-agent-worker-docs
     git merge --no-edit origin/main
     ```
   - **If no open PR exists:** fetch `origin/main`, record the remote standing-branch tip (if a stale branch remains from a closed or squash-merged PR), and reset the local branch to `origin/main`:
     ```bash
     git fetch origin main
     REMOTE_STANDING_TIP=$(git ls-remote --heads origin refs/heads/automation/sync-oz-agent-worker-docs | awk '{print $1}')
     git checkout -B automation/sync-oz-agent-worker-docs origin/main
     ```

2. **Clone `warpdotdev/oz-agent-worker` outside the `docs` checkout.**
   ```bash
   WORKER_DIR=$(mktemp -d /tmp/oz-agent-worker-XXXXXX)
   git clone https://github.com/warpdotdev/oz-agent-worker.git "$WORKER_DIR"
   ```

3. **Resolve the commit range from the prepared branch's checkpoint.**
   - **Automated (`repository_dispatch`) runs:** ALWAYS read `BASE_COMMIT` from `commit` in `.agents/skills/sync_worker_docs/references/last_synced_commit.json` on the prepared standing branch. Treat `dispatch_base_commit` from the dispatch payload as informational trigger metadata only — never let it override the recorded checkpoint, so a failed or superseded earlier release is included in the next sync range.
   - **Manual (`workflow_dispatch`) runs:** use `base_ref_override` when explicitly provided; otherwise read `commit` from `.agents/skills/sync_worker_docs/references/last_synced_commit.json`.
   - `SOURCE_COMMIT`: resolve `source_commit` (when provided) or `source_ref` (default `main`) to a full SHA with `git -C "$WORKER_DIR" rev-parse`.
   - **Stale-source / out-of-order guard (automated runs without `base_ref_override`):**
     - If `SOURCE_COMMIT == BASE_COMMIT` or `git -C "$WORKER_DIR" merge-base --is-ancestor "$SOURCE_COMMIT" "$BASE_COMMIT"` succeeds, the target release is already incorporated; stop and report a no-op result without editing docs, regressing `last_synced_commit.json`, or pushing.
     - If `BASE_COMMIT` is not an ancestor of `SOURCE_COMMIT` (divergent histories), stop and report an error instead of advancing the checkpoint.

4. **Run the deterministic surface extractor.**
   Pass `--enforce-forward` on automated runs (and manual runs without `base_ref_override`); omit `--enforce-forward` only when an explicit manual `base_ref_override` is supplied:
   ```bash
   python3 .agents/skills/sync_worker_docs/scripts/extract_worker_surfaces.py diff \
     --repo "$WORKER_DIR" \
     --base "$BASE_COMMIT" \
     --head "$SOURCE_COMMIT" \
     --enforce-forward \
     --output /tmp/worker_surface_diff.json
   ```
   - If the extractor reports `"status": "noop_stale"`, stop and report a no-op result without modifying docs or pushing.
   - If the extractor exits with code `2`, stop and report the parser or divergent-history failure rather than proceeding silently.

5. **Review both the surface diff and the full relevant git diff.**
   - Inspect `/tmp/worker_surface_diff.json` for every added, removed, or changed CLI flag, YAML key, environment variable, and Helm value.
   - Inspect `git -C "$WORKER_DIR" diff "$BASE_COMMIT..$SOURCE_COMMIT" -- <file>` for every path in `changed_doc_relevant_files` to catch behavioral changes with no schema diff (such as `mergeConfig` precedence rules, default changes, validation errors, RBAC changes, or deprecation aliases).
   - Inspect `git -C "$WORKER_DIR" log --oneline "$BASE_COMMIT..$SOURCE_COMMIT"` to understand commit intent.

6. **Decide whether documentation needs an update.**
   - If the diff contains only internal refactors, dependency pins, CI changes, or test-only changes with no user-visible impact, report a no-op result and do not commit, push, or open/update a PR.

7. **Update the affected docs pages and baseline metadata on the standing branch.**
   - Apply minimal, accurate edits to the affected pages under `src/content/docs/factories/self-hosting/`.
   - Keep `reference.mdx` consistent with Go struct tags, defaults, validation constraints, and `mergeConfig` precedence.
   - Update `.agents/skills/sync_worker_docs/references/last_synced_commit.json` with the new `commit`, `ref`, and UTC `updated_at` timestamp.

8. **Commit locally and validate before pushing.**
   `style_lint.py --changed` inspects committed diffs against `origin/main` (`origin/main...HEAD`), so commit the updated pages and `last_synced_commit.json` locally on `automation/sync-oz-agent-worker-docs` first, then run both checks from the root of `warpdotdev/docs`:
   ```bash
   git add src/content/docs/factories/self-hosting/ .agents/skills/sync_worker_docs/references/last_synced_commit.json
   git commit -m "docs: sync self-hosted worker docs with oz-agent-worker <ref>"
   python3 .agents/skills/style_lint/style_lint.py --changed
   npm run build
   ```
   Confirm `style_lint.py --changed` scans every edited `.mdx` page with `0` issues. If either check fails, fix the issue, `git commit --amend --no-edit`, and re-run both checks until clean.

9. **Push and open or update the PR.**
   - **If `PR_NUMBER` was found in step 1:** push with an ordinary fast-forward push (`git push origin automation/sync-oz-agent-worker-docs`) and update the existing PR title and body so they reflect the full synced commit range and all changed surfaces across the open PR.
   - **If no open PR existed:** push the validated commit to `origin/automation/sync-oz-agent-worker-docs`, using `--force-with-lease` against `REMOTE_STANDING_TIP` only when a stale remote standing branch existed (for example after a closed or squash-merged PR):
     ```bash
     if [[ -n "$REMOTE_STANDING_TIP" ]]; then
       git push --force-with-lease="refs/heads/automation/sync-oz-agent-worker-docs:$REMOTE_STANDING_TIP" -u origin automation/sync-oz-agent-worker-docs
     else
       git push -u origin automation/sync-oz-agent-worker-docs
     fi
     ```
     Then create a PR against `main` (`--draft` when `create_draft_pr` is `true`) with label `factory:docs-factory`.
   - Include in the PR body: the synced `oz-agent-worker` commit range and release ref, a concise summary of changed surfaces and updated pages, and the exact validation commands and results.
   - Clean up temporary files (`/tmp/oz-agent-worker-*`, `/tmp/worker_surface_diff.json`) before finishing; never commit scratch artifacts.
