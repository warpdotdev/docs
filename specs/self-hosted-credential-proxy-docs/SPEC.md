# Customer Documentation for Self-Hosted Credential Proxies (`warp-credential-proxy`)

Work item: `warpdotdev/docs#1329`
Requester: Dan Michelin (`@dmichelin`)

## Summary

Add customer-facing documentation in `warpdotdev/docs` for deploying and operating self-hosted credential proxies (`warp-credential-proxy`) with `oz-agent-worker`. Self-hosted credential proxies keep proxied managed secret values out of agent execution environments by injecting per-run nonces into the agent and substituting real secret values only in HTTPS request headers sent to admin-configured allowed hosts.

## Product behavior

### Content design plan

- **Target audience and JTBD:** A platform or security engineer running self-hosted `oz-agent-worker` deployments on an Enterprise team who needs factory agents to authenticate to external HTTPS APIs without exposing raw secret values inside agent containers or hosts.
- **Problem statement:** Self-hosted `oz-agent-worker` now supports `warp-credential-proxy` across all four backends (`docker`, `kubernetes`, `direct`, `command`), and team admins can register deployment tokens and configure proxied secrets in the web app. Without customer documentation, operators do not know how to register a token, deploy `warp-credential-proxy`, wire `credential_proxy_url` into each worker backend, rotate tokens/CAs, or diagnose proxy/CA failures.
- **Goals:** After reading the documentation, the reader can:
  1. Decide whether a managed secret fits **Proxied** delivery mode given its protocol and security boundaries.
  2. Register a deployment token, deploy `warp-credential-proxy` on Docker or Kubernetes, configure a proxied team secret with allowed hosts, and connect `oz-agent-worker`.
  3. Rotate or revoke deployment tokens and diagnose common proxy, CA-trust, and host-policy errors.
- **Content type and model:** Combined feature documentation (`draft_feature_doc` / `.agents/templates/feature-doc.md`) for the new page, because the reader needs both the architecture/trust-boundary model and the end-to-end setup and operations procedure in one place. Target updates to existing pages inherit each page's existing content type (short-form plan for `secrets.mdx` and `reference.mdx`; cross-link additions elsewhere).

### Required customer-facing documentation behaviors

1. **New guide: `src/content/docs/factories/self-hosting/credential-proxy.mdx`**
   - Title: `Credential proxy` (frontmatter `title: Credential proxy`).
   - Lead with a 1–3 sentence summary stating what the self-hosted credential proxy does and that it requires an Enterprise self-hosted worker setup.
   - Include a concise availability note reflecting current rollout state (see Assumptions).
   - **How it works & trust boundaries:**
     - Explain the nonce-substitution flow: agent receives a per-run nonce instead of the secret value; agent sends HTTPS requests through `warp-credential-proxy`; for an admin-allowed host on port `443`, the proxy terminates TLS with its team CA, fetches the real value from Warp on demand (cached up to 60 seconds), and replaces the nonce in request headers only.
     - State explicitly what the proxy does and does **not** protect against:
       - Does not filter responses (if an allowed host echoes request headers, the agent sees the secret).
       - Listener is plain HTTP (client JWT crosses it; keep the proxy on a trusted internal network).
       - Run outside the agent's isolation boundary (an agent with root access on the same host can read proxy memory).
       - Does not terminate already-open tunnels when a run ends (client JWTs expire at most after 24 hours; secret reads stop earlier because Warp checks run state on each read, subject to the 60-second cache).
       - Does not block direct traffic that bypasses the proxy (direct traffic carries only nonces; use network policy for egress control).
   - **Prerequisites:**
     - Enterprise plan with self-hosting enabled and `oz-agent-worker` version `v2026-12-28-23-48-38` or later.
     - Team admin permission to manage **Auth proxy tokens** and create/edit proxied team secrets.
     - Outbound HTTPS access from `warp-credential-proxy` to `https://app.warp.dev` and from `oz-agent-worker` to the proxy's `/_internal/ca` endpoint.
   - **Step 1 — Register a deployment token:**
     - Navigate to **Team Settings** > **Compute** > **Auth proxy tokens** in the `{VARS.FACTORY_WEB_APP}`.
     - Click **Create token**, confirm **Create token**, and copy the one-time `wcp_<uuid>.<secret>[.v1.<route>]` credential. Note that the token is shown once and its CA certificate expires after 90 days.
   - **Step 2 — Run `warp-credential-proxy`:**
     - **Docker:** Provide a runnable `docker run` example using `us-east4-docker.pkg.dev/astral-field-294621/warp-public-images/warp-credential-proxy:latest` (noting `:<git-sha>` for version pinning, multi-arch `linux/amd64` and `linux/arm64`), mounting the token file read-only at `/run/secrets/deployment-credential` (readable by the container's non-root user) and setting:
       - `WARP_CREDENTIAL_PROXY_SERVER_URL=https://app.warp.dev`
       - `WARP_CREDENTIAL_PROXY_TOKEN_FILE=/run/secrets/deployment-credential`
       - Document `WARP_CREDENTIAL_PROXY_TEAM_ID` as **optional** (positive integer team ID; when set, restricts the proxy to client tokens for that team only).
     - **Kubernetes:** Provide raw `Secret`, `Deployment` (with `/healthz` liveness probe and `/readyz` readiness probe on port `3128`, mounting the token Secret read-only), and `Service` (`ClusterIP` on port `3128`) manifests, noting that no customer Helm chart ships for `warp-credential-proxy` yet.
     - **Verify readiness:** Check `GET /readyz` (`200`, `"ready"`) and `GET /_internal/ca` (returns the public CA PEM certificate).
     - Include a concise table of self-hosted `WARP_CREDENTIAL_PROXY_*` environment variables (`SERVER_URL`, `TOKEN` / `TOKEN_FILE`, `LISTEN`, `MAX_CONNECTIONS`, `PRIVATE_HOSTS`, `TEAM_ID`, `JWT_ISSUER`, `DEBUG_CACHE`). Omit Warp-hosted-only variables (`CA_CERT_FILE`, `CA_KEY_FILE`, `WORKLOAD_TOKEN`, `PLACEMENT_ID`).
   - **Step 3 — Connect `oz-agent-worker`:**
     - Show setting `credential_proxy_url` in worker YAML, `OZ_CREDENTIAL_PROXY_URL` in the environment, or `--credential-proxy-url` on the CLI (precedence: CLI > env > YAML; format `http://host:port` or `https://host:port` with no userinfo, path, query, or fragment).
     - Summarize backend behavior:
       - **Docker & Kubernetes:** Loopback hosts (`localhost`, `127.0.0.0/8`, `::1`) are rejected at startup. For Helm-managed Kubernetes workers, pass `OZ_CREDENTIAL_PROXY_URL` via `worker.extraEnv` (or `--credential-proxy-url` via `worker.extraArgs`). Note that the Kubernetes `setup` init container does not receive proxy variables.
       - **Direct:** Loopback URLs (for example `http://127.0.0.1:3128`) are allowed. The worker writes temporary CA files on the host and deletes them when the task exits.
       - **Command:** Proxy variables and `WARP_CREDENTIAL_PROXY_CA_CERT` are placed in the dispatch payload `env` map (never in the dispatch subprocess environment). The external runtime must write `WARP_CREDENTIAL_PROXY_CA_CERT` to `/tmp/warp-credential-proxy/proxy-ca.pem` (`NODE_EXTRA_CA_CERTS`) and append it to the system CA bundle at `/tmp/warp-credential-proxy/combined-ca.pem` (`SSL_CERT_FILE`) before starting `oz`.
     - State the conflict rule: operator-configured task environment variables must not override any proxy or CA variable (`HTTP_PROXY`, `HTTPS_PROXY`, `http_proxy`, `https_proxy`, `NO_PROXY`, `no_proxy`, `SSL_CERT_FILE`, `CURL_CA_BUNDLE`, `REQUESTS_CA_BUNDLE`, `GIT_SSL_CAINFO`, `AWS_CA_BUNDLE`, `NODE_EXTRA_CA_CERTS`) on a proxied task, or the worker fails the task. Tasks without proxied secrets are unaffected.
   - **Step 4 — Configure a proxied secret:**
     - Link to `factories/secrets/#configuring-a-proxied-secret` and summarize: set **Delivery mode** to **Proxied** and enter 1–32 exact ASCII DNS hostnames in **Allowed hosts** (one per line; no ports, paths, IPs, or wildcards), then attach the secret to an agent as usual.
   - **Rotating and revoking tokens:**
     - Explain that `warp-credential-proxy` fetches its CA certificate and expiry once at startup and does not hot-reload them.
     - Rotating a token in **Auth proxy tokens** replaces the credential and certificate immediately; update the mounted credential and restart `warp-credential-proxy`.
     - Revoking a token is permanent and immediately blocks credential reads.
   - **Limitations:**
     - Headers only (no nonce replacement in URLs or request bodies).
     - No `Authorization: Basic` substitution (Base64-encoded nonces are not detected, including `git` over HTTPS).
     - Port `443` only (other ports are tunneled without inspection).
     - HTTP/1.1 only on inspected hosts (HTTP/2 clients such as gRPC do not work on inspected hosts).
     - Public destination IPs only by default (private/loopback/link-local/metadata addresses are blocked unless listed in `WARP_CREDENTIAL_PROXY_PRIVATE_HOSTS`).
     - No upstream proxy support (`warp-credential-proxy` ignores `HTTPS_PROXY` and connects directly to destinations).
     - Tools that ignore standard CA environment variables (such as Java's default truststore) require custom CA trust configuration.
     - Standby/pre-warmed sandboxes do not pre-configure proxy state.
   - **Troubleshooting:**
     - Concise symptom-to-cause table covering `407`, `503` (`not ready`, `verification is unavailable`, `could not resolve credentials`, `busy`), `403` on `CONNECT` and plain HTTP, client TLS certificate errors, destination receiving the literal nonce, worker startup rejection of loopback URLs, and worker task failure on proxy/CA env var conflicts.

2. **Update `src/content/docs/factories/secrets.mdx`**
   - Under `## Creating a raw-value secret`, document the **Delivery mode** field (**Environment variable** vs. **Proxied**) and **Allowed hosts** field.
   - Add a focused subsection (anchor `#configuring-a-proxied-secret`) stating:
     - Only team-owned raw-value secrets (**Secret key**) support **Proxied** delivery mode.
     - Configuring **Proxied** delivery mode or editing **Allowed hosts** requires team admin permissions.
     - Secret values for proxied secrets must be non-empty and cannot contain ASCII control characters.
     - **Allowed hosts** accepts 1–32 exact ASCII DNS hostnames (one per line, max 253 characters, lowercase normalized, no schemes, ports, paths, IP addresses, or wildcards).
     - Proxied secrets require a self-hosted worker connected to a `warp-credential-proxy` deployment; link to `/factories/self-hosting/credential-proxy/`.

3. **Update `src/content/docs/factories/self-hosting/reference.mdx`**
   - Add `--credential-proxy-url` / `OZ_CREDENTIAL_PROXY_URL` to `### Optional` under `## Worker flags`, including precedence (`--credential-proxy-url` > `OZ_CREDENTIAL_PROXY_URL` > YAML `credential_proxy_url`), URL format rules, and loopback rejection on Docker/Kubernetes.
   - Add precedence bullet under `## Config file` (around line 79).
   - Add `credential_proxy_url` to top-level `### Config file fields` (around line 171).
   - Add `OZ_CREDENTIAL_PROXY_URL` note or cross-link to `/factories/self-hosting/credential-proxy/` in `## Related pages`.

4. **Update `src/sidebar.ts` and cross-link existing self-hosting pages**
   - Register `{ slug: 'factories/self-hosting/credential-proxy', label: 'Credential proxy' }` in `src/sidebar.ts` under `Managed self-hosting` (alongside `private-container-registry` / `data-storage`).
   - Add concise 1–2 sentence cross-links (no duplicated setup steps) in:
     - `src/content/docs/factories/self-hosting/index.mdx` (Related pages)
     - `src/content/docs/factories/self-hosting/managed-docker.mdx` (Related pages + short note on loopback rejection)
     - `src/content/docs/factories/self-hosting/managed-kubernetes.mdx` (Related pages + short note on `worker.extraEnv` `OZ_CREDENTIAL_PROXY_URL` and `setup` init container exclusion)
     - `src/content/docs/factories/self-hosting/managed-direct.mdx` (Related pages + short note that loopback URLs are allowed)
     - `src/content/docs/factories/self-hosting/external-orchestrators.mdx` (Command backend section + Related pages noting the `WARP_CREDENTIAL_PROXY_CA_CERT` dispatch contract)
     - `src/content/docs/factories/self-hosting/security-and-networking.mdx` (Data boundaries / Related pages referencing credential proxy trust boundaries)
     - `src/content/docs/factories/self-hosting/troubleshooting.mdx` (Task failures / Related pages pointing to credential proxy troubleshooting)

5. **Compliance claims policy**
   - Follow `.agents/references/compliance-claims-policy.md`. Do not mention HIPAA or imply any unapproved security certification or compliance attestation from using a credential proxy.

## Technical design

### Files to create and modify

| File | Change | Target lines / anchor |
| --- | --- | --- |
| `src/content/docs/factories/self-hosting/credential-proxy.mdx` | Create new combined feature guide (`title: Credential proxy`) | New file |
| `src/sidebar.ts` | Add `Credential proxy` entry under `Managed self-hosting` | `src/sidebar.ts:519-522` |
| `src/content/docs/factories/secrets.mdx` | Document **Delivery mode** and **Allowed hosts** (`#configuring-a-proxied-secret`) | `src/content/docs/factories/secrets.mdx:25-44` |
| `src/content/docs/factories/self-hosting/reference.mdx` | Add `--credential-proxy-url`, `OZ_CREDENTIAL_PROXY_URL`, `credential_proxy_url`, and precedence | `reference.mdx:33-37`, `74-80`, `166-173`, `255+` |
| `src/content/docs/factories/self-hosting/index.mdx` | Add Related pages link | `index.mdx:148-156` |
| `src/content/docs/factories/self-hosting/managed-docker.mdx` | Add brief proxy note / Related pages link | `managed-docker.mdx:242+` |
| `src/content/docs/factories/self-hosting/managed-kubernetes.mdx` | Add brief proxy note (`worker.extraEnv`) / Related pages link | `managed-kubernetes.mdx:245-255`, `316+` |
| `src/content/docs/factories/self-hosting/managed-direct.mdx` | Add brief proxy note / Related pages link | `managed-direct.mdx:102-135` |
| `src/content/docs/factories/self-hosting/external-orchestrators.mdx` | Add Command backend proxy CA file contract summary / Related pages link | `external-orchestrators.mdx:84-130` |
| `src/content/docs/factories/self-hosting/security-and-networking.mdx` | Link to credential proxy trust boundaries in Data boundaries & Related pages | `security-and-networking.mdx:11-30`, `133+` |
| `src/content/docs/factories/self-hosting/troubleshooting.mdx` | Add short credential proxy failure pointer in Task failures & Related pages | `troubleshooting.mdx:99-110`, `219+` |

### Illustrative snippets

Sidebar placement (`src/sidebar.ts:518-522`):

```ts
'factories/self-hosting/monitoring',
{ slug: 'factories/self-hosting/data-storage', label: 'Self-hosted agent data storage' },
{ slug: 'factories/self-hosting/credential-proxy', label: 'Credential proxy' },
{ slug: 'factories/self-hosting/reference', label: 'Worker reference' },
'factories/self-hosting/troubleshooting',
```

Worker reference flag entry (`src/content/docs/factories/self-hosting/reference.mdx:33-37`):

```markdown
* `--credential-proxy-url` or `OZ_CREDENTIAL_PROXY_URL` env var — Base URL (`http://host:port` or `https://host:port`, without userinfo, path, query, or fragment) of a self-hosted `warp-credential-proxy` deployment. Precedence: `--credential-proxy-url` > `OZ_CREDENTIAL_PROXY_URL` > YAML `credential_proxy_url`. Loopback hosts are rejected on Docker and Kubernetes. See [Credential proxy](/factories/self-hosting/credential-proxy/).
```

### Authoritative source references for implementer verification

- `warpdotdev/warp-credential-proxy`: `README.md`, `cmd/warp-credential-proxy/main.go`, release `v0.0.1`, public image `us-east4-docker.pkg.dev/astral-field-294621/warp-public-images/warp-credential-proxy` (`:latest`, `:<git-sha>`).
- `warpdotdev/oz-agent-worker`: PR #208 (`docs/configuration.md`, `docs/backends/{docker,kubernetes,direct,command}.md`, `internal/worker/credential_proxy.go`), release `v2026-12-28-23-48-38`.
- `warpdotdev/warp-server`:
  - `logic/credential_proxy/self_hosted.go` (`wcp_` prefix, 90-day CA expiry, SHA-256 fingerprint pinning).
  - `logic/managed_secrets/delivery_policy.go` (team-owned raw secrets only, non-empty without ASCII control characters, 1–32 exact ASCII DNS hostnames).
  - `client/packages/factory/src/pages/UserSettings/compute/auth-proxy-tokens.tsx` (**Auth proxy tokens**, **Create token**, **Rotate**, **Revoke**).
  - `client/packages/factory/src/pages/Secrets/secret-delivery-fields.tsx` (**Delivery mode**: **Environment variable** / **Proxied**, **Allowed hosts**).
  - `config/prod.yaml:338` (`credential_proxy: false`) vs. `config/staging.yaml:348` (`credential_proxy: true`).

### Docs PR contract requirements

- Documentation risk classification: `engineering-review-required` (adds a new feature page, CLI flags, env vars, UI labels, and security boundaries).
- Required PR body sections per `.agents/references/doc-quality-policy.md`:
  - `## Content design plan`
  - `## Documentation risk`
  - `## Unverified claims`
  - `## Usability validation`
- Apply both `factory:docs-factory` and `warpy-factory` labels when opening/finalizing the implementation PR.
- Follow the compression contract (`<=1500` words for a combined feature page unless a justified overage is documented, at most 1–2 callouts, never consecutive, deletion-only "Cut again" pass).

## Decisions

1. **Dedicated page under `factories/self-hosting/credential-proxy.mdx` vs. inline additions to `secrets.mdx` and backend pages**
   - *Options:* (A) New dedicated page under `Managed self-hosting` with concise cross-links from existing pages. (B) Split content inline across `secrets.mdx`, `managed-docker.mdx`, `managed-kubernetes.mdx`, and `security-and-networking.mdx`.
   - *Winner:* Option A. Deploying `warp-credential-proxy`, rotating tokens/CAs, and understanding proxy trust boundaries is a distinct self-hosting operational workflow that spans all four backends. A single canonical page avoids duplicating setup and security limitations across six pages.

2. **`WARP_CREDENTIAL_PROXY_TEAM_ID` documented as optional (requester decision)**
   - *Options:* (A) Require `WARP_CREDENTIAL_PROXY_TEAM_ID` and explain how to obtain a numeric team ID. (B) Document `WARP_CREDENTIAL_PROXY_TEAM_ID` as optional in the configuration table and omit it from the minimal quickstart commands.
   - *Winner:* Option B. Confirmed directly by requester Dan Michelin (`@dmichelin`): "`WARP_CREDENTIAL_PROXY_TEAM_ID` is optional".

3. **Title and UI terminology alignment**
   - *Options:* (A) Title the page "Auth proxy" to match the UI card. (B) Title the page "Credential proxy" to match the binary (`warp-credential-proxy`), config (`credential_proxy_url`), and feature name, and quote the exact UI label **Auth proxy tokens** in setup steps.
   - *Winner:* Option B. Matches operator-facing CLI/config/image names while keeping UI click paths verbatim and accurate.

4. **Kubernetes deployment instructions before Helm chart support (`WAR-7648`)**
   - *Options:* (A) Omit Kubernetes proxy deployment until a Helm chart exists. (B) Provide minimal raw Kubernetes `Secret`/`Deployment`/`Service` manifests for `warp-credential-proxy` plus `worker.extraEnv` (`OZ_CREDENTIAL_PROXY_URL`) for the existing `oz-agent-worker` Helm chart.
   - *Winner:* Option B. Kubernetes is a primary Enterprise self-hosting backend and `oz-agent-worker` already supports it end-to-end.

## Assumptions

The requester answered the `WARP_CREDENTIAL_PROXY_TEAM_ID` question directly and raised no objections to the other proposed defaults. The following choices are recorded as assumptions:

- **Assumption 1 (Availability / rollout framing):** `features.credential_proxy` is currently `false` in `warp-server/config/prod.yaml:338` (`WAR-7602` is in Backlog). Present self-hosted credential proxies as available for Enterprise self-hosted teams with a brief note to contact Warp if **Auth proxy tokens** or **Proxied** delivery mode is not yet enabled for the team, so the page stays accurate both during rollout and after general enablement.
- **Assumption 2 (Kubernetes deployment & versions):** Cover raw Kubernetes `Secret`/`Deployment`/`Service` manifests for `warp-credential-proxy` plus `worker.extraEnv` (`OZ_CREDENTIAL_PROXY_URL`) for the worker Helm chart. Recommend `us-east4-docker.pkg.dev/astral-field-294621/warp-public-images/warp-credential-proxy:latest` (noting `:<git-sha>` for pinning) and `oz-agent-worker` `v2026-12-28-23-48-38` or later.
- **Assumption 3 (Production server URL):** Document `WARP_CREDENTIAL_PROXY_SERVER_URL=https://app.warp.dev` with the default `WARP_CREDENTIAL_PROXY_JWT_ISSUER`.
- **Assumption 4 (Guide title and sidebar placement):** Title the new guide `Credential proxy` at `/factories/self-hosting/credential-proxy/` under `Managed self-hosting` in `src/sidebar.ts`, referencing **Auth proxy tokens** verbatim in UI steps.
- **Assumption 5 (Warp-hosted scope):** Exclude Warp-hosted credential proxy provisioning; state only that **Proxied** delivery mode applies to self-hosted workers with a configured credential proxy.

## Out of scope

- **Warp-hosted credential proxy sidecars:** Not yet wired in `warp-server`; do not document hosted-only env vars (`CA_CERT_FILE`, `CA_KEY_FILE`, `WORKLOAD_TOKEN`, `PLACEMENT_ID`) or promise a release timeline.
- **Customer Helm chart for `warp-credential-proxy`:** Deferred to `WAR-7648`.
- **Local `warp-server` development setup:** `WARP_CREDENTIAL_PROXY_INSECURE_SERVER` and building from Go source are internal developer workflows, not customer docs.
- **Custom language-specific truststore setup (for example Java `keytool`):** Mention the limitation concisely without maintaining per-runtime truststore tutorials.
- **Compliance or certification claims:** Explicitly excluded under `.agents/references/compliance-claims-policy.md`.

## Validation criteria

All commands run from `/workspace/docs` after implementation:

1. **Style lint passes with zero errors on changed files:**
   ```bash
   python3 .agents/skills/style_lint/style_lint.py --changed
   ```
2. **Site builds cleanly with MDX, sidebar, and frontmatter validation:**
   ```bash
   npm run build
   ```
3. **Internal link and heading-anchor check passes with zero broken links:**
   ```bash
   python3 .agents/skills/check_for_broken_links/check_links.py --internal-only
   ```
4. **UI reference validation passes on changed files:**
   ```bash
   python3 .agents/skills/validate_ui_refs/validate_ui_refs.py --changed
   ```
5. **Compression contract check passes for the new combined feature page:**
   ```bash
   python3 .agents/skills/doc_quality_policy/check_compression_contract.py \
     src/content/docs/factories/self-hosting/credential-proxy.mdx --content-type feature-doc
   ```
6. **PR-contract check passes on the finalized PR body (risk metadata and `VERIFY` accounting):**
   ```bash
   python3 .agents/skills/doc_quality_policy/check_pr_contract.py --body-file <pr-body-file>
   ```
7. **Compliance claims check confirms zero HIPAA or unsupported compliance claims in changed files:**
   ```bash
   git --no-pager diff main -- src/ | grep -iE 'hipaa|baa|soc ?2|iso ?27001|fedramp' || true
   ```
   Expected result: empty output (no matches).
8. **Usability validation:** Complete the `.agents/skills/validate_docs_usability/SKILL.md` walkthrough for the primary self-hosted credential proxy setup journey and record the result in the PR's `## Usability validation` section.
