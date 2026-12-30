# Split PR #1316 and retire Referrals Program documentation

## Summary

Split [warpdotdev/docs#1316](https://github.com/warpdotdev/docs/pull/1316) into two pull requests:

1. **PR #1316 (narrowed in place):** Model catalog, web search models, and custom router examples (`web-search.mdx`, `custom-routers.mdx`, `model-choice.mdx`).
2. **This PR (`factory/retire-referrals-program`):** Retire the Referrals Program documentation page (`refer-a-friend.mdx`) by replacing its active program content with a concise retirement notice, and remove active navigation and cross-links to the retired program.

## Product behavior

1. Visiting `/support-and-community/community/refer-a-friend/` (or any existing `vercel.json` redirect targeting it) displays a concise notice stating that Warp's referral rewards program was retired in December 2026 and new referral invites are no longer available.
2. The page removes the former invite steps, reward tier table, digital gift card table, international shipping and customs fee tables, full terms and conditions, and historical FAQs.
3. The page gives readers two next steps:
   - Link to [Managing team membership](/knowledge-and-collaboration/teams/) for inviting teammates to a Warp team.
   - Link to [referrals@warp.dev](mailto:referrals@warp.dev) for questions about past referrals or previously earned rewards (see Assumptions).
4. Active navigation and cross-links no longer advertise Refer a Friend as an active feature:
   - Removed from the Support & Community sidebar (`src/sidebar.ts`).
   - Removed from the "Programs" section on `src/content/docs/support-and-community/index.mdx`.
   - Removed from active feature lists on `src/content/docs/support-and-community/troubleshooting-and-support/known-issues.mdx` and `src/content/docs/support-and-community/troubleshooting-and-support/using-warp-offline.mdx`.
5. PR #1316 modifies only `web-search.mdx`, `custom-routers.mdx`, and `model-choice.mdx`, with its title and description updated to reflect the narrowed scope.

## Technical design

### Part 1: Narrow PR #1316 (`factory/dec-2026-models-and-referrals` -> `main`)

- Check out `factory/dec-2026-models-and-referrals`.
- Restore `src/content/docs/support-and-community/community/refer-a-friend.mdx` to `origin/main`:
  ```bash
  git checkout origin/main -- src/content/docs/support-and-community/community/refer-a-friend.mdx
  ```
- Leave the three remaining files unchanged from PR #1316:
  - `src/content/docs/agents/capabilities/web-search.mdx`
  - `src/content/docs/agents/inference/custom-routers.mdx`
  - `src/content/docs/agents/inference/model-choice.mdx`
- Commit and push to `factory/dec-2026-models-and-referrals`.
- Update PR #1316's title (e.g., `docs: update model catalog, web search models, and custom router examples`) and PR body to remove Referrals references and cross-link this Referrals retirement PR.

### Part 2: Retire Referrals Program docs (`factory/retire-referrals-program` -> `main`)

- **`src/content/docs/support-and-community/community/refer-a-friend.mdx`**:
  - Update frontmatter `title` to sentence case (`Referral program (retired)`) and `description` to a standalone 50–160 character summary (e.g., `Warp's referral rewards program was retired in December 2026. New referral invites are no longer available.`). Remove `sidebar.label` since the page is delisted from `src/sidebar.ts`.
  - Replace the body with a short retirement notice (no reward tables, shipping/customs tables, terms, or FAQs):
    - State that Warp's referral rewards program was retired in December 2026 and new referral invites are no longer available.
    - Point readers who want to invite teammates to [Managing team membership](/knowledge-and-collaboration/teams/).
    - Direct questions about past referrals or previously earned rewards to [referrals@warp.dev](mailto:referrals@warp.dev).
    - End with a `## Related pages` section per `AGENTS.md` (linking to `/knowledge-and-collaboration/teams/` and `/support-and-community/`).
  - Do not claim that desktop **Settings** > **Referrals** has been removed unless verified in a shipped stable desktop release (preserving the verification finding from PR #1316).
  - Follow `.agents/references/compliance-claims-policy.md` (do not mention or imply HIPAA compliance).
- **`src/sidebar.ts:869`**: Remove `{ slug: 'support-and-community/community/refer-a-friend', label: 'Refer a Friend & Earn Rewards' },`.
- **`src/content/docs/support-and-community/index.mdx:91`**: Remove the `* [**Refer a Friend**](/support-and-community/community/refer-a-friend/) — ...` bullet from `## Programs`.
- **`src/content/docs/support-and-community/troubleshooting-and-support/known-issues.mdx:25`**: Remove `, [Refer a Friend](/support-and-community/community/refer-a-friend/)` from the online features parenthetical and remove the extra trailing space before `)`.
- **`src/content/docs/support-and-community/troubleshooting-and-support/using-warp-offline.mdx:32`**: Remove `* [Refer a Friend](/support-and-community/community/refer-a-friend/)`.
- **`vercel.json`**: Leave all 8 existing redirects targeting `/support-and-community/community/refer-a-friend/` intact so legacy links resolve to the retirement notice without 404s.
- **PR metadata**: Include the required `warpdotdev/docs` PR body sections per `.agents/references/doc-quality-policy.md` and `.agents/references/content-design-plan.md`, and apply both `factory:docs-factory` and `warpy-factory` labels.

## Decisions

### Referrals page retirement strategy (decided by requester `hongyi-chen`)

- **Option A — Minimal retirement notice on `refer-a-friend.mdx` (chosen):**
  - *Advantages:* Preserves the canonical URL and existing `vercel.json` redirects; gives visitors from old links or search results a clear explanation; removes outdated reward tiers, terms, and FAQs.
  - *Disadvantages:* Keeps one small retirement page in the repo.
- **Option B — Delete `refer-a-friend.mdx` and redirect to `/` (rejected):**
  - *Advantages:* Zero ongoing page surface.
  - *Disadvantages:* Visitors following old referral links land on `/` with no explanation of why the page disappeared.
- **Option C — Delete `refer-a-friend.mdx`, add a retirement FAQ in Support & Community, and redirect there (rejected):**
  - *Advantages:* Consolidates into Support & Community.
  - *Disadvantages:* `support-and-community/` has no general FAQ page (only `pricing-faqs.mdx`); creating a one-question FAQ violates `AGENTS.md` FAQ admission rules.

## Assumptions

The requester selected Option A and did not specify the following details. Each is recorded as an assumption:

1. **Assumption — Reuse PR #1316 in place for the 3 model/web-search/custom-router files:** Narrow `factory/dec-2026-models-and-referrals` (PR #1316) to the 3 non-referral files and use this branch (`factory/retire-referrals-program`) for the Referrals retirement PR, preserving PR #1316's URL, labels, and history.
2. **Assumption — Retain `referrals@warp.dev`, omit Printfection contact:** Keep a single sentence pointing past-referral and previously-earned-reward questions to `referrals@warp.dev`, and remove `support@printfection.com` along with the retired shipping/swag sections.
3. **Assumption — Delist from sidebar and active internal links:** Remove `refer-a-friend` from `src/sidebar.ts`, `support-and-community/index.mdx`, `known-issues.mdx`, and `using-warp-offline.mdx` so it is no longer advertised as an active feature, while keeping the URL live for direct links and `vercel.json` redirects.
4. **Assumption — Keep the 3 model/web-search/custom-router files unchanged from PR #1316:** Do not alter the content of `web-search.mdx`, `custom-routers.mdx`, or `model-choice.mdx`.

## Out of scope

- Deleting `refer-a-friend.mdx` or changing `vercel.json` redirects to point to `/` or another page.
- Documenting removal of the desktop **Settings** > **Referrals** UI (deferred until a stable desktop release removes it).
- Editing historical changelog entries (`src/content/docs/changelog/2022.mdx`, `2023.mdx`, `2026.mdx`).
- Modifying content in `web-search.mdx`, `custom-routers.mdx`, or `model-choice.mdx`.

## Validation criteria

### PR #1316 (narrowed model/web-search/custom-router PR)

1. `git --no-pager diff --name-only origin/main..HEAD` on `factory/dec-2026-models-and-referrals` outputs only:
   - `src/content/docs/agents/capabilities/web-search.mdx`
   - `src/content/docs/agents/inference/custom-routers.mdx`
   - `src/content/docs/agents/inference/model-choice.mdx`
2. `python3 .agents/skills/style_lint/style_lint.py --changed` passes with 0 errors.
3. `npm run typecheck && npm run test:heading-vars && npm run build && npm run test:heading-tocs && npm run test:homepage-json-ld` all pass.
4. `python3 .agents/skills/check_for_broken_links/check_links.py --internal-only` passes with 0 broken internal links.

### Referrals retirement PR (`factory/retire-referrals-program`)

1. `grep -rn "refer-a-friend" src/sidebar.ts src/content/docs/support-and-community/index.mdx src/content/docs/support-and-community/troubleshooting-and-support/known-issues.mdx src/content/docs/support-and-community/troubleshooting-and-support/using-warp-offline.mdx` returns 0 matches.
2. `python3 .agents/skills/style_lint/style_lint.py --changed` passes with 0 errors.
3. `npm run typecheck && npm run test:heading-vars && npm run build && npm run test:heading-tocs && npm run test:homepage-json-ld` all pass, and `.vercel/output/static/support-and-community/community/refer-a-friend/index.html` exists.
4. `python3 .agents/skills/check_for_broken_links/check_links.py --internal-only` passes with 0 broken internal links.
5. PR body includes required `.agents/references/doc-quality-policy.md` sections (`## Content design plan`, risk classification, `VERIFY` accounting).
6. Visual verification (static screenshot via `computer_use`) of `/support-and-community/community/refer-a-friend/` confirms the concise retirement notice renders cleanly and "Refer a Friend & Earn Rewards" is absent from the Support & Community sidebar.
