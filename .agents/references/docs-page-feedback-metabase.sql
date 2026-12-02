-- Docs site analytics → BigQuery → Metabase
-- Table: `warp-data-357114.prod.stg_website_events`
-- Pipeline: RudderStack (same as docs_404 / weekly-404-monitor)
-- Metabase: Native query → database "BigQuery prod" (id 2)
--
-- Events (track unless noted):
--   docs_page_view       — HTML page views (also RS page() calls)
--   docs_page_feedback   — footer thumbs
--   docs_search          — Pagefind search queries
--   docs_agent_retrieve  — GET /retrieve (agents / MCP-style content)
--   docs_404             — broken URLs
--
-- GitBook Insights mapping:
--   Traffic → page_view + search + feedback
--   Agents & MCP → agent_retrieve
--   Broken links → docs_404
--   AI Assistant → Kapa product analytics (not this table)

-- ---------------------------------------------------------------------------
-- 1) Page views by section (last 28 days) — Traffic
-- ---------------------------------------------------------------------------
SELECT
  JSON_VALUE(event_properties, '$.page_section') AS page_section,
  COUNT(*) AS page_views,
  COUNT(DISTINCT anonymous_id) AS visitors
FROM `warp-data-357114.prod.stg_website_events`
WHERE event_type = 'track'
  AND event_name = 'docs_page_view'
  AND event_date >= DATE_SUB(CURRENT_DATE(), INTERVAL 27 DAY)
GROUP BY 1
ORDER BY page_views DESC;

-- ---------------------------------------------------------------------------
-- 2) Top pages by views (last 28 days)
-- ---------------------------------------------------------------------------
SELECT
  JSON_VALUE(event_properties, '$.page_path') AS page_path,
  COUNT(*) AS page_views,
  COUNT(DISTINCT anonymous_id) AS visitors
FROM `warp-data-357114.prod.stg_website_events`
WHERE event_type = 'track'
  AND event_name = 'docs_page_view'
  AND event_date >= DATE_SUB(CURRENT_DATE(), INTERVAL 27 DAY)
GROUP BY 1
ORDER BY page_views DESC
LIMIT 200;

-- ---------------------------------------------------------------------------
-- 3) Feedback up/down by page (last 28 days)
-- ---------------------------------------------------------------------------
SELECT
  JSON_VALUE(event_properties, '$.page_path') AS page_path,
  JSON_VALUE(event_properties, '$.vote') AS vote,
  COUNT(*) AS votes
FROM `warp-data-357114.prod.stg_website_events`
WHERE event_type = 'track'
  AND event_name = 'docs_page_feedback'
  AND event_date >= DATE_SUB(CURRENT_DATE(), INTERVAL 27 DAY)
  AND JSON_VALUE(event_properties, '$.vote') IN ('up', 'down')
GROUP BY 1, 2
ORDER BY votes DESC
LIMIT 500;

-- ---------------------------------------------------------------------------
-- 4) Downvotes with comments
-- ---------------------------------------------------------------------------
SELECT
  event_date,
  JSON_VALUE(event_properties, '$.page_path') AS page_path,
  JSON_VALUE(event_properties, '$.comment') AS comment,
  JSON_VALUE(event_properties, '$.referrer') AS referrer,
  event_timestamp
FROM `warp-data-357114.prod.stg_website_events`
WHERE event_type = 'track'
  AND event_name = 'docs_page_feedback'
  AND event_date >= DATE_SUB(CURRENT_DATE(), INTERVAL 27 DAY)
  AND JSON_VALUE(event_properties, '$.vote') = 'down'
  AND NULLIF(TRIM(JSON_VALUE(event_properties, '$.comment')), '') IS NOT NULL
ORDER BY event_timestamp DESC
LIMIT 500;

-- ---------------------------------------------------------------------------
-- 5) Helpfulness rate vs page views (min feedback volume)
-- ---------------------------------------------------------------------------
WITH views AS (
  SELECT
    JSON_VALUE(event_properties, '$.page_path') AS page_path,
    COUNT(*) AS page_views
  FROM `warp-data-357114.prod.stg_website_events`
  WHERE event_type = 'track'
    AND event_name = 'docs_page_view'
    AND event_date >= DATE_SUB(CURRENT_DATE(), INTERVAL 27 DAY)
  GROUP BY 1
),
feedback AS (
  SELECT
    JSON_VALUE(event_properties, '$.page_path') AS page_path,
    COUNTIF(JSON_VALUE(event_properties, '$.vote') = 'up') AS ups,
    COUNTIF(JSON_VALUE(event_properties, '$.vote') = 'down') AS downs,
    COUNT(*) AS feedback_total
  FROM `warp-data-357114.prod.stg_website_events`
  WHERE event_type = 'track'
    AND event_name = 'docs_page_feedback'
    AND event_date >= DATE_SUB(CURRENT_DATE(), INTERVAL 27 DAY)
    AND JSON_VALUE(event_properties, '$.vote') IN ('up', 'down')
  GROUP BY 1
)
SELECT
  COALESCE(f.page_path, v.page_path) AS page_path,
  IFNULL(v.page_views, 0) AS page_views,
  IFNULL(f.ups, 0) AS ups,
  IFNULL(f.downs, 0) AS downs,
  IFNULL(f.feedback_total, 0) AS feedback_total,
  SAFE_DIVIDE(f.ups, f.feedback_total) AS helpful_rate
FROM feedback f
FULL OUTER JOIN views v USING (page_path)
WHERE IFNULL(f.feedback_total, 0) >= 5
ORDER BY downs DESC, page_views DESC
LIMIT 200;

-- ---------------------------------------------------------------------------
-- 6) Top search queries (last 28 days)
-- ---------------------------------------------------------------------------
SELECT
  JSON_VALUE(event_properties, '$.query') AS query,
  COUNT(*) AS searches,
  AVG(SAFE_CAST(JSON_VALUE(event_properties, '$.result_count') AS INT64)) AS avg_results
FROM `warp-data-357114.prod.stg_website_events`
WHERE event_type = 'track'
  AND event_name = 'docs_search'
  AND event_date >= DATE_SUB(CURRENT_DATE(), INTERVAL 27 DAY)
  AND NULLIF(TRIM(JSON_VALUE(event_properties, '$.query')), '') IS NOT NULL
GROUP BY 1
ORDER BY searches DESC
LIMIT 200;

-- ---------------------------------------------------------------------------
-- 7) Agent retrieve volume (Agents & MCP analogue)
-- ---------------------------------------------------------------------------
SELECT
  event_date,
  JSON_VALUE(event_properties, '$.user_agent_class') AS user_agent_class,
  COUNT(*) AS retrieves,
  COUNTIF(JSON_VALUE(event_properties, '$.ok') = 'true'
    OR JSON_VALUE(event_properties, '$.ok') = '1') AS ok_count,
  AVG(SAFE_CAST(JSON_VALUE(event_properties, '$.chunk_count') AS INT64)) AS avg_chunks
FROM `warp-data-357114.prod.stg_website_events`
WHERE event_type = 'track'
  AND event_name = 'docs_agent_retrieve'
  AND event_date >= DATE_SUB(CURRENT_DATE(), INTERVAL 27 DAY)
GROUP BY 1, 2
ORDER BY 1, 2;

-- ---------------------------------------------------------------------------
-- 8) Daily traffic overview
-- ---------------------------------------------------------------------------
SELECT
  event_date,
  event_name,
  COUNT(*) AS events,
  COUNT(DISTINCT anonymous_id) AS visitors
FROM `warp-data-357114.prod.stg_website_events`
WHERE event_type = 'track'
  AND event_name IN (
    'docs_page_view',
    'docs_page_feedback',
    'docs_search',
    'docs_agent_retrieve',
    'docs_404'
  )
  AND event_date >= DATE_SUB(CURRENT_DATE(), INTERVAL 89 DAY)
GROUP BY 1, 2
ORDER BY 1, 2;

-- ---------------------------------------------------------------------------
-- 9) Smoke test — any docs analytics in last 7 days
-- ---------------------------------------------------------------------------
SELECT event_name, COUNT(*) AS n
FROM `warp-data-357114.prod.stg_website_events`
WHERE event_type = 'track'
  AND event_name IN (
    'docs_page_view',
    'docs_page_feedback',
    'docs_search',
    'docs_agent_retrieve',
    'docs_404'
  )
  AND event_date >= DATE_SUB(CURRENT_DATE(), INTERVAL 7 DAY)
GROUP BY 1
ORDER BY n DESC;
