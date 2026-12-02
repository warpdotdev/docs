-- Docs page helpfulness → BigQuery → Metabase
-- Source: RudderStack track event `docs_page_feedback`
-- Table:  `warp-data-357114.prod.stg_website_events`
-- Same pipeline as `docs_404` (see weekly-404-monitor).
--
-- Metabase: New question → Native query → database "BigQuery prod" (id 2)
-- Paste one of the queries below. Save as a model or pin to a dashboard.

-- ---------------------------------------------------------------------------
-- 1) Last 28 days: up vs down by page
-- ---------------------------------------------------------------------------
SELECT
  COALESCE(
    NULLIF(
      REGEXP_REPLACE(
        LOWER(
          REGEXP_REPLACE(
            SPLIT(
              REGEXP_REPLACE(
                JSON_VALUE(event_properties, '$.page_path'),
                r'^https?://[^/]+',
                ''
              ),
              '?'
            )[OFFSET(0)],
            r'#.*$',
            ''
          )
        ),
        r'/+$',
        ''
      ),
      ''
    ),
    '/'
  ) AS page_path,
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
-- 2) Last 28 days: downvotes with comments (priority for docs fixes)
-- ---------------------------------------------------------------------------
SELECT
  event_date,
  JSON_VALUE(event_properties, '$.page_path') AS page_path,
  JSON_VALUE(event_properties, '$.page_url') AS page_url,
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
-- 3) Daily totals (dashboard time series)
-- ---------------------------------------------------------------------------
SELECT
  event_date,
  JSON_VALUE(event_properties, '$.vote') AS vote,
  COUNT(*) AS votes
FROM `warp-data-357114.prod.stg_website_events`
WHERE event_type = 'track'
  AND event_name = 'docs_page_feedback'
  AND event_date >= DATE_SUB(CURRENT_DATE(), INTERVAL 89 DAY)
  AND JSON_VALUE(event_properties, '$.vote') IN ('up', 'down')
GROUP BY 1, 2
ORDER BY 1, 2;

-- ---------------------------------------------------------------------------
-- 4) Helpfulness rate by page (min volume filter)
-- ---------------------------------------------------------------------------
WITH votes AS (
  SELECT
    COALESCE(
      NULLIF(
        REGEXP_REPLACE(
          LOWER(
            REGEXP_REPLACE(
              SPLIT(
                REGEXP_REPLACE(
                  JSON_VALUE(event_properties, '$.page_path'),
                  r'^https?://[^/]+',
                  ''
                ),
                '?'
              )[OFFSET(0)],
              r'#.*$',
              ''
            )
          ),
          r'/+$',
          ''
        ),
        ''
      ),
      '/'
    ) AS page_path,
    JSON_VALUE(event_properties, '$.vote') AS vote
  FROM `warp-data-357114.prod.stg_website_events`
  WHERE event_type = 'track'
    AND event_name = 'docs_page_feedback'
    AND event_date >= DATE_SUB(CURRENT_DATE(), INTERVAL 27 DAY)
    AND JSON_VALUE(event_properties, '$.vote') IN ('up', 'down')
)
SELECT
  page_path,
  COUNTIF(vote = 'up') AS ups,
  COUNTIF(vote = 'down') AS downs,
  COUNT(*) AS total,
  SAFE_DIVIDE(COUNTIF(vote = 'up'), COUNT(*)) AS helpful_rate
FROM votes
GROUP BY page_path
HAVING total >= 5
ORDER BY downs DESC, total DESC
LIMIT 200;
