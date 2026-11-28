-- Analytics Dashboard Query Pack
-- Adjust date windows as needed.

-- 1) Onboarding completions (last 30 days)
SELECT date_trunc('day', created_at) AS day, COUNT(*) AS onboarding_completed
FROM analytics_events
WHERE event_name = 'onboarding_completed'
  AND created_at >= NOW() - INTERVAL '30 days'
GROUP BY 1
ORDER BY 1;

-- 2) Daily check-ins (last 30 days)
SELECT date_trunc('day', created_at) AS day, COUNT(*) AS checkins
FROM analytics_events
WHERE event_name = 'daily_checkin_completed'
  AND created_at >= NOW() - INTERVAL '30 days'
GROUP BY 1
ORDER BY 1;

-- 3) Action updates by status (last 30 days)
SELECT
  event_data->>'status' AS status,
  COUNT(*) AS count
FROM analytics_events
WHERE event_name = 'sovereign_action_updated'
  AND created_at >= NOW() - INTERVAL '30 days'
GROUP BY 1
ORDER BY 2 DESC;

-- 4) Weekly sovereign loop completion estimate (event-based)
-- Based on weekly_review_viewed payload snapshot.
SELECT
  date_trunc('week', created_at) AS week,
  AVG((event_data->>'weeklySovereignLoopCompleted')::boolean::int) AS loop_completion_rate
FROM analytics_events
WHERE event_name = 'weekly_review_viewed'
  AND created_at >= NOW() - INTERVAL '12 weeks'
GROUP BY 1
ORDER BY 1;

-- 5) Top active tormentors (last 30 days)
SELECT
  active_tormentor,
  COUNT(*) AS occurrences
FROM energy_logs
WHERE created_at >= NOW() - INTERVAL '30 days'
  AND active_tormentor IS NOT NULL
GROUP BY active_tormentor
ORDER BY occurrences DESC;

-- 6) User retention proxy (users with check-ins in trailing windows)
WITH c AS (
  SELECT user_id, MIN(created_at) AS first_seen
  FROM energy_logs
  GROUP BY user_id
)
SELECT
  COUNT(*) FILTER (WHERE EXISTS (
    SELECT 1 FROM energy_logs e
    WHERE e.user_id = c.user_id
      AND e.created_at >= c.first_seen + INTERVAL '7 days'
      AND e.created_at <  c.first_seen + INTERVAL '8 days'
  )) AS retained_d7_users,
  COUNT(*) FILTER (WHERE EXISTS (
    SELECT 1 FROM energy_logs e
    WHERE e.user_id = c.user_id
      AND e.created_at >= c.first_seen + INTERVAL '30 days'
      AND e.created_at <  c.first_seen + INTERVAL '31 days'
  )) AS retained_d30_users,
  COUNT(*) AS cohort_users
FROM c;
