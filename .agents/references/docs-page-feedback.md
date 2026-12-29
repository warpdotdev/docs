# Docs site analytics

Site metrics emit on two channels:

1. **RudderStack** (browser + server) — optional warehouse path when the data
   team has access. SQL samples:
   [docs-page-feedback-metabase.sql](./docs-page-feedback-metabase.sql).
2. **Vercel Web Analytics** custom events (redacted) — readable via **Vercel
   MCP** for scheduled self-improve loops **without** BigQuery or Metabase.
   Helpers: `src/lib/docs-vercel-analytics.js`. Skill:
   `.agents/skills/docs-site-signals/`.

No app database.

## RudderStack track events

| Event | Source |
| --- | --- |
| `docs_page_view` | `RudderStackAnalytics` + `page()` |
| `docs_page_feedback` | `PageHelpfulness.astro` |
| `docs_search` | `DocsSearchTracking` / `docs-search-analytics.js` |
| `docs_agent_retrieve` | `GET /retrieve` |
| `docs_404` | `Docs404Tracking.astro` |

### Properties (RudderStack)

- **Page-ish:** `page_path`, `page_url`, `page_title`, `page_section`,
  `referrer`, `search`
- **Feedback:** `vote` (`up`/`down`), `comment`, plus page fields
- **Search:** `query` (max 200), `query_length`, `result_count` (numeric,
  including 0), `source`, `page_path`
- **Agent retrieve:** `query_length`, `status`, `ok`, `chunk_count`,
  `user_agent`, `user_agent_class` — **never** raw query text

## Vercel custom events (loop / MCP)

| Event | Safe `data` only |
| --- | --- |
| `DocsPageFeedback` | `pagePath`, `vote`, `hasComment` |
| `Docs404` | `pathClass` + optional `path` (known section only) |
| `DocsSearch` | `resultCount`, `queryLength`, `zeroResults`, `pagePath` |
| `DocsAgentRetrieve` | Not emitted from `/retrieve` (avoids request URL leak) |

Never put feedback comments or search query strings in VA payloads.
`CustomHead` sets `window.webAnalyticsBeforeSend` to strip query/hash from
event URLs. External referrer capture remains native VA SDK behavior.

## Env

- `PUBLIC_RUDDERSTACK_WRITE_KEY` / `PUBLIC_RUDDERSTACK_DATA_PLANE_URL` —
  RudderStack (optional for loops; keep `vercel.json` `connect-src` aligned)
- `@vercel/analytics` is already on the site (`CustomHead` / `api.astro`)

## Code

- `src/lib/docs-site-analytics.js` — RudderStack names + server track
- `src/lib/docs-vercel-analytics.js` — VA names + redacted builders
- `src/components/PageHelpfulness.astro`
- `src/components/Docs404Tracking.astro`
- `src/lib/docs-search-analytics.js`
- `src/lib/kapa-agent-retrieval.js`

## Extending

1. Emit RudderStack (if desired) and a **redacted** VA dual-emit.
2. Document both names here.
3. Teach `docs-site-signals` any new VA event filters.
4. Optional: warehouse SQL sample for data-team dashboards.

## Using the metrics

Weekly: `.agents/skills/docs-site-signals/`. Log decisions in
`.kapa/docs-improvements.md` when Kapa-driven. Downvotes, 404 paths, and
zero-result search **volume** (not query text) feed doc fixes.
