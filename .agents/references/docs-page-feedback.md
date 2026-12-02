# Docs page feedback

Footer thumbs on every Starlight page (`PageHelpfulness.astro` via
`FeedbackFooter.astro`) and on `/api` record whether a page helped.

## Storage path (BigQuery, no app database)

```text
Browser thumbs
  → RudderStack track `docs_page_feedback`
  → Warp data plane (PUBLIC_RUDDERSTACK_*)
  → warehouse load
  → BigQuery `warp-data-357114.prod.stg_website_events`
  → Metabase (database id 2, BigQuery prod)
```

This is the **same pipeline** as `docs_404` used by
`weekly-404-monitor`. Do **not** add Vercel KV/Postgres for thumbs.

### RudderStack (primary, warehouse)

- Event name: `docs_page_feedback`
- Event type: `track`
- Required Vercel env (all environments), already used for 404s:
  - `PUBLIC_RUDDERSTACK_WRITE_KEY`
  - `PUBLIC_RUDDERSTACK_DATA_PLANE_URL` (proxied via `https://app.warp.dev`;
    keep `connect-src` in `vercel.json` aligned)

### Event properties

- `page_path` — pathname, e.g. `/factories/troubleshooting/`
- `page_url` — absolute URL
- `vote` — `up` or `down`
- `comment` — optional free text on downvote (max 500 chars)
- `referrer` — `document.referrer` when present

### Vercel Web Analytics (secondary glance only)

- Custom event: `DocsPageFeedback` (`pagePath`, `vote`, `hasComment`)
- Project → Analytics → Custom Events (Pro/Enterprise)
- **Not** the Metabase source of truth

## Metabase dashboard

1. Open [warp.metabaseapp.com](https://warp.metabaseapp.com).
2. **New** → **SQL query** → database **BigQuery prod** (id `2`).
3. Paste queries from
   [docs-page-feedback-metabase.sql](./docs-page-feedback-metabase.sql).
4. Save each as a question; pin to a collection/dashboard
   (e.g. “Docs page helpfulness”).
5. Suggested cards:
   - Daily up/down time series (query 3)
   - Top downvoted pages (query 1 filtered `vote = 'down'`)
   - Downvotes with comments (query 2)
   - Helpfulness rate by page, min 5 votes (query 4)

### Smoke-test SQL (after merge + traffic)

```sql
SELECT COUNT(*) AS n
FROM `warp-data-357114.prod.stg_website_events`
WHERE event_type = 'track'
  AND event_name = 'docs_page_feedback'
  AND event_date >= DATE_SUB(CURRENT_DATE(), INTERVAL 7 DAY);
```

Zero rows usually means the PR is not live yet, RudderStack env vars
are missing on Vercel, or the warehouse lag has not caught up (same
checks as `docs_404`).

Agents can also hit Metabase with `METABASE_API_KEY` the same way
`weekly-404-monitor/run_404_report.py` does (`DB_ID = 2`).

## Rolling feedback into improvements

1. **Kapa** — Docs + Front top questions, gaps, uncertain threads.
2. **Page feedback** — Metabase/`stg_website_events` for
   `event_name = 'docs_page_feedback'` and `vote = 'down'`, group by
   `page_path`, prefer rows with `comment`.
3. **Cross-check** — Match downvoted paths to Kapa themes before
   drafting.
4. **Record** — Log path, counts, and PR in `.agents/logs/` or
   `.kapa/docs-improvements.md`.

## Implementation files

- `src/components/PageHelpfulness.astro` — UI + track calls
- `src/components/FeedbackFooter.astro` — Starlight footer mount
- `src/pages/api.astro` — API reference mount + analytics loaders
- `src/components/RudderStackAnalytics.astro` — SDK load
- `.agents/references/docs-page-feedback-metabase.sql` — Metabase SQL
