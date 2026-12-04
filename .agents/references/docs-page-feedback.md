# Docs site analytics (BigQuery / Metabase)

Inspired by
[GitBook site analytics](https://gitbook.com/docs/analytics/insights)
(Traffic, Agents & MCP, feedback, search, broken links). Warp Docs lands
the same class of signals in BigQuery through RudderStack — **no app
database**.

## Pipeline

```text
Browser /server
  → RudderStack (PUBLIC_RUDDERSTACK_WRITE_KEY + DATA_PLANE_URL)
  → warp-data-357114.prod.stg_website_events
  → Metabase BigQuery prod (database id 2)
```

Same path as `docs_404` / `weekly-404-monitor`.

## Events (`event_type = 'track'`)

| Event | Source | GitBook analogue |
| --- | --- | --- |
| `docs_page_view` | `RudderStackAnalytics` + `page()` | Traffic views |
| `docs_page_feedback` | `PageHelpfulness.astro` | Traffic feedback |
| `docs_search` | `DocsSearchTracking` (Pagefind) | Traffic search |
| `docs_agent_retrieve` | `GET /retrieve` server | Agents & MCP |
| `docs_404` | `Docs404Tracking.astro` | Broken links |

AI Assistant Q&A quality stays in **Kapa** analytics (not this table).

### Shared page properties

`page_path`, `page_url`, `page_title`, `page_section`, `referrer`, `search`

### Feedback properties

`page_path`, `page_url`, `vote` (`up`/`down`), `comment`, `referrer`

### Search properties

`query` (max 200), `query_length`, `result_count`, `source` (`pagefind`),
`page_path`

### Agent retrieve properties (no raw query text)

`query_length`, `status`, `ok`, `chunk_count`, `user_agent`,
`user_agent_class` (`browser` / `script` / `bot_or_agent` / `unknown`)

## Vercel env (required)

Already used for 404s — set on **all** environments:

- `PUBLIC_RUDDERSTACK_WRITE_KEY`
- `PUBLIC_RUDDERSTACK_DATA_PLANE_URL` (proxied via `https://app.warp.dev`;
  keep `vercel.json` `connect-src` aligned)

Without these, **no** pageview, feedback, search, agent, or 404 events reach
BQ.

## Metabase dashboard

1. [warp.metabaseapp.com](https://warp.metabaseapp.com) → New SQL →
   **BigQuery prod**
2. Paste queries from
   [docs-page-feedback-metabase.sql](./docs-page-feedback-metabase.sql)
3. Suggested cards (GitBook-style):
   - Daily overview by event (query 8)
   - Page views by section / top pages (1–2)
   - Feedback + helpful rate vs views (3–5)
   - Top searches (6)
   - Agent retrieve volume (7)
   - Keep existing 404 monitor for broken URLs

Smoke: query 9 after merge + traffic.

## Implementation files

- `src/lib/docs-site-analytics.js` — event names + server track helper
- `src/components/RudderStackAnalytics.astro` — load SDK + page view
- `src/components/DocsSearchTracking.astro` — Pagefind search
- `src/components/PageHelpfulness.astro` — thumbs
- `src/components/Docs404Tracking.astro` — 404s
- `src/lib/kapa-agent-retrieval.js` — agent retrieve track
- `.agents/references/docs-page-feedback-metabase.sql`

## Rolling into doc improvements

1. Metabase downvotes + comments + low helpful_rate pages
2. Kapa gaps / uncertain answers
3. Top `docs_search` queries with weak docs hits
4. Log decisions in `.kapa/docs-improvements.md`
