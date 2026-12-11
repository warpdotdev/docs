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

1. **Clone `warpdotdev/oz-agent-worker` outside the `docs` checkout.**
   ```bash
   WORKER_DIR=$(mktemp -d /tmp/oz-agent-worker-XXXXXX)
   git clone https://github.com/warpdotdev/oz-agent-worker.git "$WORKER_DIR"
   ```

2. **Resolve the commit range.**
   - `BASE_COMMIT`: use `base_ref` from the trigger payload when provided; otherwise read `commit` from `.agents/skills/sync_worker_docs/references/last_synced_commit.json`.
   - `SOURCE_COMMIT`: resolve `source_commit` or `source_ref` (default `main`) to a full SHA with `git -C "$WORKER_DIR" rev-parse`.
   - If `BASE_COMMIT == SOURCE_COMMIT`, stop and report a no-op result.

3. **Run the deterministic surface extractor.**
   ```bash
   python3 .agents/skills/sync_worker_docs/scripts/extract_worker_surfaces.py diff \
     --repo "$WORKER_DIR" \
     --base "$BASE_COMMIT" \
     --head "$SOURCE_COMMIT" \
     --output /tmp/worker_surface_diff.json
   ```
   If the extractor exits with code `2`, stop and report the parser failure rather than proceeding silently.

4. **Review both the surface diff and the full relevant git diff.**
   - Inspect `/tmp/worker_surface_diff.json` for every added, removed, or changed CLI flag, YAML key, environment variable, and Helm value.
   - Inspect `git -C "$WORKER_DIR" diff "$BASE_COMMIT..$SOURCE_COMMIT" -- <file>` for every path in `changed_doc_relevant_files` to catch behavioral changes with no schema diff (such as `mergeConfig` precedence rules, default changes, validation errors, RBAC changes, or deprecation aliases).
   - Inspect `git -C "$WORKER_DIR" log --oneline "$BASE_COMMIT..$SOURCE_COMMIT"` to understand commit intent.

5. **Decide whether documentation needs an update.**
   - If the diff contains only internal refactors, dependency pins, CI changes, or test-only changes with no user-visible impact, report a no-op result and do not open or update a PR.

6. **Update the affected docs pages and baseline metadata.**
   - Apply minimal, accurate edits to the affected pages under `src/content/docs/factories/self-hosting/`.
   - Keep `reference.mdx` consistent with Go struct tags, defaults, validation constraints, and `mergeConfig` precedence.
   - Update `.agents/skills/sync_worker_docs/references/last_synced_commit.json` with the new `commit`, `ref`, and UTC `updated_at` timestamp.

7. **Validate before pushing.**
   Run both checks from the root of `warpdotdev/docs` and fix any errors:
   ```bash
   python3 .agents/skills/style_lint/style_lint.py --changed
   npm run build
   ```

8. **Push to the standing branch and open or update the PR.**
   - Standing branch: `automation/sync-oz-agent-worker-docs`.
   - Check for an existing open PR:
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
   - **If an open PR exists:** fetch `origin/main` and `origin/automation/sync-oz-agent-worker-docs`, check out `automation/sync-oz-agent-worker-docs`, merge `origin/main` cleanly (preserving unmerged sync changes), commit the new updates, push, and update the PR title and body so they cover the full synced commit range.
   - **If no open PR exists:** branch `automation/sync-oz-agent-worker-docs` from `origin/main`, commit, push, and create a PR against `main` with `--draft` when `create_draft_pr` is `true` and label `factory:docs-factory`.
   - Include in the PR body: the synced `oz-agent-worker` commit range and release ref, a concise summary of changed surfaces and updated pages, and the exact validation commands and results.
   - Clean up temporary files (`/tmp/oz-agent-worker-*`, `/tmp/worker_surface_diff.json`) before finishing; never commit scratch artifacts.
