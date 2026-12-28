# Full docs audit and wording polish pass (post-Nov 30, 2026 PR batch)

## Summary

Run a thorough documentation audit and wording polish pass across `warpdotdev/docs` (432 pages at `16b339f5`) following the November 30, 2026 merged PR batch (12 PRs touching 47 docs files). Deliver the work as four focused PRs separated by concern and documentation risk: linter false-positive and glossary cleanup, post-batch cross-page factual and terminology consistency, repo-wide prose/callout/link polish, and screenshot-width standardization. Defer `privacy.mdx` and other privacy/billing pages actively edited in open PRs `#1059` and `#836`.

## Technical design

### Baseline at `warpdotdev/docs@16b339f5`

- **Corpus:** 432 `.md`/`.mdx` files in `src/content/docs/`.
- **Nov 30, 2026 merged PR batch (`84f53ec6^..16b339f5`):** 12 PRs (`#1089`, `#1058`, `#1103`, `#1100`, `#1105`, `#1101`, `#1104`, `#1071`, `#1083`, `#989`, `#990`, `#1096`) touching 47 unique docs files.
- **Clean automated checks:**
  - `check_links.py --internal-only`: 0 broken links across 432 files (5,526 links); 0 internal root-relative links missing trailing slashes.
  - `validate_ui_refs.py --all`: 0 issues across 425 files.
  - Compliance/model spot checks: 0 occurrences of `HIPAA`, 0 occurrences of retired `Claude Sonnet 4.5`.
- **`style_lint.py --all` baseline (1,250 warnings across 309/425 files):**
  - `unrecognized-term`: 849 across 255 files
  - `screenshot-width`: 175 across 60 files
  - `tone-buzzword`: 75
  - `factory-proper-noun`: 40 (18 in Nov 30 files; 22 in other files — many are sanctioned UI labels such as `Factory user`, `Factory Editor`, `Build your first Factory`)
  - `tone-meta-opener`: 26
  - `callout-density`: 20
  - `header-case`: 19 (includes third-party proper nouns such as `Microsoft Teams`, `Gemini Enterprise`, `Google Cloud Private Service Connect`, `Azure Private Link`, and generated license headers in `open-source-licenses.mdx`)
  - `callout-consecutive`: 17
  - `product-casing`: 14 (all 14 in `privacy.mdx`, deferred)
  - `ui-backtick`: 6 (all 6 are false positives on keyboard keys, filenames/extensions, or API field names)
  - `oz-term`: 4 (all 4 in `privacy.mdx`, deferred)
  - `link-anchor`: 3 (all 3 raw URLs in `src/content/docs/guides/external-tools/how-to-set-up-ollama.mdx`)
  - `deprecated-term`: 2 (both in `privacy.mdx`, deferred)

### PR slicing plan

Split implementation into four focused PRs so each PR is reviewable, testable in isolation, and cleanly classified under `.agents/references/doc-quality-policy.md`:

#### PR 1: `style_lint.py` false-positive fixes and glossary alignment (`Risk: low`)

- **Target files:** `.agents/skills/style_lint/style_lint.py`, its unit test suite under `.agents/skills/style_lint/`, and `.agents/references/terminology.md` (only for confirmed missing Warp product terms).
- **Required changes:**
  1. **`factory-proper-noun` exemptions:** Exempt sanctioned literal UI role and button labels documented in `.agents/references/terminology.md` (`Factory user`, `Factory User`, `Factory Editor`, `Default Factory role`, `Build your first Factory`) while continuing to flag bare `Factory` in mid-sentence prose and singular `Warp Factory`.
  2. **`ui-backtick` exemptions:** Do not flag keyboard keys (`Enter`, `Esc`, `Tab`, etc., which `AGENTS.md` requires in backticks), file extensions/filenames (`.dmg`, `.command`, `settings.toml`), or snake_case API JSON fields (`status_message`, `detail`) after action verbs.
  3. **`header-case` exemptions:** Add verified third-party product/feature proper nouns to `PROPER_FEATURE_NAMES` or `STANDALONE_PROPER_NOUNS` (`Gemini Enterprise`, `Google Cloud Private Service Connect`, `Azure Private Link`, `Model Context Protocol`, `Microsoft Teams`, `Slack`, `Linear`, `Docker`, `Playwright`, `ChatGPT`, `Claude Pro`, `Markdown`, `Finder`) and exclude generated `src/content/docs/support-and-community/community/open-source-licenses.mdx` from `header-case` checks.
  4. **`unrecognized-term` refinement:** Distinguish real missing glossary entries from standard UI navigation/control labels (`Appearance`, `Privacy`, `Platform`, `Models`, `Profiles`, `Integrations`, `New Chat`, `Runs`, `GitHub`, `Linux`, `Windows`, etc.) and non-clickable field labels that should be quoted rather than bolded. Add any genuinely missing Warp product terms to `.agents/references/terminology.md` with review provenance per `sync_terminology`.
  5. **Tests:** Add unit tests covering each exemption and verifying true positives (such as singular `Warp Factory` in `src/content/docs/factories/integrations/teams.mdx:146`) are still caught.

#### PR 2: Post-Nov 30 batch cross-page consistency and factual audit (`Risk: engineering-review-required`)

- **Target files:** The 47 docs files changed in `84f53ec6^..16b339f5` and any sibling pages where cross-checks uncover drift or outdated claims (excluding deferred privacy/billing files listed below).
- **Required changes:**
  1. Cross-check all 47 files against sibling pages, `developers/agent-api-openapi.yaml`, `/workspace/warp`, and `/workspace/warp-server`.
  2. Before editing or confirming any server-backed field, endpoint, or behavior, run `.agents/skills/doc_quality_policy/server_rollout.py` to confirm production rollout status.
  3. Fix confirmed outdated claims, terminology drift (including `src/content/docs/factories/integrations/teams.mdx:146` singular `"Warp Factory"` and all remaining real `factory-proper-noun` hits across `agents/cli/oz-cli/api-keys.mdx`, `factories/factory-as-code.mdx`, `factories/how-factories-work.mdx`, `factories/integrations/azure-devops.mdx`, `factories/quickstart.mdx`, `factories/benchmarks.mdx`, `factories/deployment-patterns.mdx`, `factories/factory-agents/configuration.mdx`, `factories/index.mdx`, `factories/infrastructure-and-security.mdx`, `factories/warp-hosting.mdx`, and `guides/agent-workflows/how-to-run-unattended-agents.mdx`), and unclear prose on touched files.
  4. Record source revisions (`repo@sha`) in `## Documentation risk` and list any product/policy claims requiring engineering or product owner confirmation in `## Unverified claims`.
  5. Apply `.agents/references/compliance-claims-policy.md`: never mention HIPAA or imply BAA/HIPAA workload support; omit unsupported compliance claims rather than leaving them behind `{/* VERIFY: ... */}` markers, and flag omitted claims in `## Unverified claims`.

#### PR 3: Repo-wide wording, tone, callout, link-text, and bold-formatting polish (`Risk: low`)

- **Target files:** All non-deferred files in `src/content/docs/` with remaining confirmed `style_lint` wording/structure issues (`tone-buzzword`, `tone-meta-opener`, `callout-density`, `callout-consecutive`, `link-anchor`, and confirmed `unrecognized-term` prose formatting issues such as bolded non-clickable field labels or bolded agent names).
- **Required changes:**
  1. Replace confirmed marketing buzzwords and filler frames (`allowing you to`, `streamlined`, `seamless`, `leverage`, etc.) with plain, specific language per `AGENTS.md` → *Words to avoid*.
  2. Remove meta-openers (`This page covers...`) and state the subject or task directly per `AGENTS.md` → *Every sentence earns its place*.
  3. Consolidate consecutive callouts (`callout-consecutive`: 17) and reduce callout density (`callout-density`: 20) to at most 0–2 callouts per page, moving multi-sentence or single-step caveats into body prose.
  4. Replace raw URL link anchors (`src/content/docs/guides/external-tools/how-to-set-up-ollama.mdx` — 3 hits) with descriptive link text.
  5. Fix remaining confirmed `unrecognized-term` formatting errors in prose (quote non-clickable UI field labels; unbold agent names in prose and list lead terms per `AGENTS.md` → *Emphasis*).
  6. Run the deletion-only "Cut again" pass on every edited page without changing verified technical behavior, commands, defaults, permissions, or billing/security claims so the PR qualifies for `Risk: low`.

#### PR 4: Repo-wide `screenshot-width` standardization (`Risk: low`)

- **Target files:** The 60 non-deferred files in `src/content/docs/` with `screenshot-width` warnings (175 total hits; top files include `agents/capabilities/planning.mdx`, `knowledge-and-collaboration/warp-drive/index.mdx`, `knowledge-and-collaboration/warp-drive/notebooks.mdx`, `agents/capabilities/full-terminal-use.mdx`, `agents/local-agents/interacting-with-agents/index.mdx`, `knowledge-and-collaboration/warp-drive/environment-variables.mdx`, `agents/capabilities/agent-profiles-permissions.mdx`).
- **Required changes:**
  1. Add explicit standard `maxWidth` values per `AGENTS.md` → *Screenshot sizing standards*:
     - `563px` default for full-window, full-pane, or broad product-surface screenshots.
     - `736px` only for wide screenshots where `563px` would make text illegible.
     - `~375px` for narrow UI surfaces (popovers, command menus, side panes, dropdowns).
     - `~300-350px` for tightly cropped controls, chips, buttons, and small menus.
  2. Keep sequences of similar screenshots within the same section at a consistent width.
  3. Visually verify representative updated pages in the local Astro dev/build preview using computer-use screenshots to confirm legibility and layout.

### Deferred files (open PR coordination)

Do not edit files actively owned by open non-draft privacy/billing PRs `#1059` and `#836` in PRs 1–4:

- `src/content/docs/support-and-community/privacy-and-security/privacy.mdx` (contains all 14 `product-casing`, 4 `oz-term`, and 2 `deprecated-term` hits; owned by `#1059` and `#836`)
- `src/content/docs/support-and-community/privacy-and-security/secret-redaction.mdx` (`#836`)
- `src/content/docs/enterprise/security-and-compliance/security-overview.mdx` (`#1059`, `#836`)
- `src/content/docs/factories/zero-data-retention.mdx` (`#1059`)
- `src/content/docs/agents/getting-started/faqs.mdx` (`#1059`, `#836`)
- `src/content/docs/agents/inference/claude-platform-linked-billing.mdx` (`#1059`)
- `src/content/docs/enterprise/enterprise-features/team-managed-keys-and-endpoints.mdx` (`#1059`)
- `src/content/docs/enterprise/support-and-resources/billing.mdx` (`#1059`)
- `src/content/docs/support-and-community/plans-and-billing/plans-pricing-refunds.mdx` (`#1059`)
- `src/content/docs/support-and-community/plans-and-billing/platform-credits.mdx` (`#1059`)
- `src/content/docs/support-and-community/plans-and-billing/pricing-faqs.mdx` (`#836`)

Also preserve standing consistency audit state PR `#876` untouched (detection-only state branch; do not guess resolutions for its 7 carried-forward findings without owner or Security/Legal confirmation).

### PR contract requirements (every content PR)

Each content PR (PRs 2, 3, and 4) must include:

- `warpy-factory` and `factory:docs-factory` labels.
- `## Content design plan` (per `.agents/references/content-design-plan.md`).
- `## Documentation risk` (generated or validated via `.agents/skills/doc_quality_policy/check_pr_contract.py`).
- `## Unverified claims` (accounting for every `{/* VERIFY: ... */}` marker and any omitted compliance claims).
- `## Usability validation` (per `.agents/skills/validate_docs_usability/SKILL.md`).

## Decisions

1. **PR slicing — multiple focused PRs vs. single monolithic PR:**
   - *Options:* (A) One combined PR across all 432 pages; (B) Multiple focused PRs split by concern and risk level.
   - *Trade-offs:* A single PR mixes low-risk formatting with technical-claim edits, blocks review on unrelated files, and creates merge-conflict risk. Focused PRs isolate `low` vs. `engineering-review-required` risk and let reviewers merge clean slices independently.
   - *Winner:* **Multiple focused PRs** (confirmed by `@hongyi-chen`).

2. **Overlap with open privacy/billing PRs (`#1059`, `#836`):**
   - *Options:* (A) Edit `privacy.mdx` and sibling privacy/billing pages now for mechanical terminology fixes; (B) Defer privacy/billing pages to `#1059` and `#836`.
   - *Trade-offs:* Editing `privacy.mdx` now guarantees merge conflicts with two non-draft PRs and risks touching privacy/compliance wording without Security/Legal approval.
   - *Winner:* **Defer privacy edits to `#1059` and `#836`** (confirmed by `@hongyi-chen`).

3. **Lint scope (`screenshot-width`, `unrecognized-term`, and `style_lint.py` false positives):**
   - *Options:* (A) Skip `screenshot-width` (175) and `unrecognized-term` (849) and leave `style_lint.py` unchanged; (B) Include `screenshot-width`, `unrecognized-term`, and `style_lint.py` false-positive fixes in scope.
   - *Trade-offs:* Skipping leaves 1,024 warnings noisy in CI/audits; including them requires an extra tooling PR and a dedicated screenshot-width PR but brings `style_lint.py --all` to a clean, high-signal baseline.
   - *Winner:* **Include `screenshot-width`, `unrecognized-term`, and `style_lint.py` cleanup in scope** (confirmed by `@hongyi-chen`).

4. **Factual consistency depth:**
   - *Options:* (A) Docs-only cross-page check; (B) Thorough full-corpus check against sibling docs, OpenAPI spec, and checked-out `/workspace/warp` and `/workspace/warp-server` sources (still obeying `compliance-claims-policy.md`).
   - *Trade-offs:* Full source verification takes more implementation effort and requires `engineering-review-required` risk classification on PR 2, but catches real product drift rather than only surface wording.
   - *Winner:* **Check everything thoroughly** (confirmed by `@hongyi-chen`).

## Assumptions

- **Assumption 1:** PR 1 (`style_lint.py` false-positive fixes) lands first (or PRs 2–4 branch/rebase on it) so `style_lint.py --changed` passes cleanly on PRs 2–4 without false positives on sanctioned UI labels.
- **Assumption 2:** `src/content/docs/support-and-community/community/open-source-licenses.mdx` is generated third-party license text and is excluded from `header-case` linting rather than hand-edited.
- **Assumption 3:** Historical `src/content/docs/changelog/` entries are preserved as historical records per `.agents/references/terminology.md` → *What still says Oz* and are not rewritten for modern terminology.
- **Assumption 4:** The first implementation PR reuses this spec branch (`factory/full-docs-audit-spec`) and draft PR; subsequent PRs branch off `main` (or the preceding slice) and reference `warpdotdev/docs#1107`.

## Out of scope

- Files actively edited in open PRs `#1059` and `#836` (`privacy.mdx`, `security-overview.mdx`, `secret-redaction.mdx`, `zero-data-retention.mdx`, and billing/privacy pages listed under *Deferred files*).
- Modifying PR `#876` (standing consistency audit state branch) or resolving its 7 carried-forward findings without owner or Security/Legal confirmation.
- Adding new documentation pages or documenting unshipped features (Gate 0 in `.agents/references/docs-worthiness-criteria.md`).
- Adding or retaining unsupported compliance claims (zero HIPAA mentions; zero unapproved certifications/attestations per `.agents/references/compliance-claims-policy.md`).
- Hand-editing generated `open-source-licenses.mdx` or historical `changelog/` entries.

## Validation criteria

Every PR in the series must pass all applicable commands from `/workspace/docs`:

1. **Style lint (changed files):**
   - Command: `python3 .agents/skills/style_lint/style_lint.py --changed`
   - Pass condition: 0 warnings on changed files (excluding deferred privacy files if untouched).
2. **Style lint (full corpus delta — after PR 4):**
   - Command: `python3 .agents/skills/style_lint/style_lint.py --all --output /tmp/style_lint_after.json`
   - Pass condition: 0 actionable warnings outside the explicitly deferred `#1059`/`#836` files (`privacy.mdx`).
3. **Style lint unit tests (PR 1):**
   - Command: `python3 -m unittest discover -s .agents/skills/style_lint`
   - Pass condition: All existing and new tests pass with exit code 0.
4. **Internal links and heading anchors (PRs 2, 3, 4):**
   - Command: `python3 .agents/skills/check_for_broken_links/check_links.py --internal-only`
   - Pass condition: 0 broken links and 0 internal root-relative links missing trailing slashes.
5. **UI reference validation (PRs 2, 3, 4):**
   - Command: `python3 .agents/skills/validate_ui_refs/validate_ui_refs.py --all`
   - Pass condition: 0 issues across all scanned files.
6. **Repository typecheck, build, and HTML tests (PRs 2, 3, 4):**
   - Commands (in order):
     ```bash
     npm run typecheck
     npm run test:heading-vars
     npm run build
     npm run test:heading-tocs
     npm run test:homepage-json-ld
     ```
   - Pass condition: All five commands exit with code 0.
7. **Agent PR contract check (PRs 2, 3, 4):**
   - Command: `python3 .agents/skills/doc_quality_policy/check_pr_contract.py` (against the PR body and changed files)
   - Pass condition: Valid `## Documentation risk`, accurate `## Unverified claims` accounting, and `warpy-factory` label applied.
8. **Compliance claims check (PRs 2, 3, 4):**
   - Command: `rg -i '\bHIPAA\b|Claude Sonnet 4\.5' src/content/docs/`
   - Pass condition: 0 matches. Every compliance claim touched or retained has documented Security/Legal approval or is omitted and flagged in `## Unverified claims`.
9. **Visual verification for screenshot-width changes (PR 4):**
   - Method: Start local docs preview (`npm run dev` or preview build) and capture static screenshots via the computer-use tool on at least 3 representative pages updated across the `563px`, `736px`, and `~375px` tiers (for example, `agents/capabilities/planning.mdx`, `knowledge-and-collaboration/warp-drive/index.mdx`, and `agents/capabilities/agent-profiles-permissions.mdx`).
   - Pass condition: Screenshots confirm legible text, no clipping, and consistent widths across consecutive figures in the same section; screenshots attached to the PR description.
