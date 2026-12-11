# Docs site analytics

Site metrics (page views, feedback, search, agent retrieve, 404s) go through
RudderStack into the same website-events warehouse path as `docs_404` — **no
app database**. An internal Metabase dashboard visualizes them for the docs
team. Pasteable warehouse SQL lives in
[docs-page-feedback-metabase.sql](./docs-page-feedback-metabase.sql)
(one Metabase question per `SELECT`).

Secondary (not warehouse): Vercel Web Analytics custom event
`DocsPageFeedback` from `PageHelpfulness.astro` when `window.va` is present.

## Events (`event_type = 'track'`)

| Event | Source |
| --- | --- |
| `docs_page_view` | `RudderStackAnalytics` + `page()` |
| `docs_page_feedback` | `PageHelpfulness.astro` |
| `docs_search` | `DocsSearchTracking` (Pagefind) |
| `docs_agent_retrieve` | `GET /retrieve` (server) |
| `docs_404` | `Docs404Tracking.astro` |

Ask AI / Q&A quality stays in **Kapa** product analytics, not these events.

### Properties

- **Page-ish:** `page_path`, `page_url`, `page_title`, `page_section`,
  `referrer`, `search`
- **Feedback:** `vote` (`up`/`down`), `comment`, plus page fields above
- **Search:** `query` (max 200), `query_length`, `result_count` (numeric,
  including 0), `source` (`pagefind`), `page_path`
- **Agent retrieve:** `query_length`, `status`, `ok`, `chunk_count`,
  `user_agent`, `user_agent_class` — **never** raw query text

Prefer warehouse column `event_name` for filters.

## Env

Set on all Vercel environments (same as 404 tracking):

- `PUBLIC_RUDDERSTACK_WRITE_KEY`
- `PUBLIC_RUDDERSTACK_DATA_PLANE_URL` (must stay allowed in `vercel.json`
  `connect-src`)

## Code

- `src/lib/docs-site-analytics.js` — event names + server track helper
- `src/components/RudderStackAnalytics.astro`
- `src/components/DocsSearchTracking.astro` /
  `src/lib/docs-search-analytics.js`
- `src/components/PageHelpfulness.astro`
- `src/components/Docs404Tracking.astro`
- `src/lib/kapa-agent-retrieval.js` (retrieve track + `waitUntil`)

## Extending

1. Emit the new event from code (constants in `docs-site-analytics.js`).
2. Document name + properties here.
3. Add a numbered `SELECT` to the SQL reference file.
4. Add a Metabase question from that query on the internal docs analytics
   dashboard (docs team).

## Using the metrics

Downvotes + comments, weak search result_count, and Kapa gaps feed doc
fixes. Log improvement decisions in `.kapa/docs-improvements.md` when
applicable.
