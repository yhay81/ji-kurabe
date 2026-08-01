SELECT
  COUNT(DISTINCT CASE WHEN name = 'visited' THEN session_hash END) AS visitors,
  COUNT(DISTINCT CASE WHEN name = 'sample_changed' THEN session_hash END) AS writers,
  COUNT(DISTINCT CASE WHEN name = 'filtered' THEN session_hash END) AS filterers,
  COUNT(DISTINCT CASE WHEN name = 'font_opened' THEN session_hash END) AS viewers,
  COUNT(DISTINCT CASE WHEN name = 'font_saved' THEN session_hash END) AS savers,
  COUNT(DISTINCT CASE WHEN name = 'compared' THEN session_hash END) AS comparers,
  COUNT(DISTINCT CASE WHEN name = 'source_opened' THEN session_hash END) AS source_users,
  COUNT(DISTINCT CASE WHEN name = 'returned' THEN session_hash END) AS returned,
  COUNT(DISTINCT CASE WHEN name = 'visited' AND day >= date('now', '-6 days', '+9 hours') THEN session_hash END) AS visitors_7d
FROM product_events
WHERE is_qa = 0;
