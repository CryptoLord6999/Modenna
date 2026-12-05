-- Read-only cross-suite integrity audit; synthetic CI database only.
BEGIN TRANSACTION READ ONLY;
DO $$
BEGIN
 IF (SELECT count(*) FROM cloud_orders) <> 8 THEN
   RAISE EXCEPTION 'Expected eight integrated browser orders';
 END IF;
 IF EXISTS (
   SELECT 1 FROM cloud_orders o
   LEFT JOIN cloud_users c ON c.id=o.client_id
   LEFT JOIN cloud_users p ON p.id=o.operator_id
   WHERE c.role IS DISTINCT FROM 'client'
      OR (o.operator_id IS NOT NULL AND p.role IS DISTINCT FROM 'operator')
      OR o.state->>'id' IS DISTINCT FROM o.id
      OR o.state->'incoming'->>'id' IS DISTINCT FROM o.id
 ) THEN RAISE EXCEPTION 'Order ownership or identity mismatch'; END IF;
 IF EXISTS (
   SELECT 1 FROM cloud_orders o
   LEFT JOIN LATERAL (
     SELECT count(*) n,min(version) lo,max(version) hi
     FROM cloud_audit a WHERE a.order_id=o.id
   ) a ON true
   WHERE a.n<>o.version+1 OR a.lo IS DISTINCT FROM 0 OR a.hi IS DISTINCT FROM o.version
 ) THEN RAISE EXCEPTION 'Incomplete order audit sequence'; END IF;
 IF EXISTS (
   SELECT 1 FROM cloud_orders o
   WHERE (o.state->>'revision')::int>0 AND NOT EXISTS (
     SELECT 1 FROM cloud_revisions r WHERE r.order_id=o.id
       AND r.revision=(o.state->>'revision')::int AND r.design=o.state->'design'
   )
 ) THEN RAISE EXCEPTION 'Latest design snapshot mismatch'; END IF;
 IF EXISTS (
   SELECT 1 FROM cloud_orders o
   WHERE o.state->'submitted'->>'revision' IS NOT NULL AND NOT EXISTS (
     SELECT 1 FROM cloud_revisions r WHERE r.order_id=o.id
       AND r.revision=(o.state->'submitted'->>'revision')::int
       AND r.design=o.state->'submitted'->'design'
   )
 ) THEN RAISE EXCEPTION 'Submitted snapshot mismatch'; END IF;
 IF EXISTS (
   SELECT 1 FROM cloud_orders o
   WHERE o.state->'approved'->>'revision' IS NOT NULL
   AND (o.state->'approved'->>'approvedBy' IS DISTINCT FROM o.client_id::text OR NOT EXISTS (
     SELECT 1 FROM cloud_revisions r WHERE r.order_id=o.id
       AND r.revision=(o.state->'approved'->>'revision')::int
       AND r.design=o.state->'approved'->'design'
   ))
 ) THEN RAISE EXCEPTION 'Approved snapshot or client mismatch'; END IF;
 IF (SELECT count(*) FROM cloud_publications)<>8 THEN RAISE EXCEPTION 'Missing release scenarios'; END IF;
 IF EXISTS (
   SELECT 1 FROM cloud_publications p JOIN cloud_orders o ON o.id=p.order_id
   LEFT JOIN LATERAL (
     SELECT action,revision FROM cloud_publication_events e
     WHERE e.order_id=p.order_id AND e.action IN ('publish','pause')
     ORDER BY e.id DESC LIMIT 1
   ) last_event ON true
   WHERE p.approved_by<>o.client_id OR last_event.revision IS DISTINCT FROM p.revision
      OR p.active IS DISTINCT FROM (last_event.action='publish')
 ) THEN RAISE EXCEPTION 'Public release history mismatch'; END IF;
 IF EXISTS (SELECT 1 FROM cloud_publications WHERE active) THEN RAISE EXCEPTION 'Pause not persisted'; END IF;
 IF (SELECT count(*) FROM director_cash)<16 OR
    (SELECT count(*) FROM director_subscription_events)<16 THEN
   RAISE EXCEPTION 'Missing finance scenarios';
 END IF;
 IF EXISTS (SELECT 1 FROM director_cash c JOIN cloud_users u ON u.id=c.actor_id WHERE u.role<>'owner')
 OR EXISTS (SELECT 1 FROM director_subscription_events s JOIN cloud_users u ON u.id=s.actor_id WHERE u.role<>'owner')
 THEN RAISE EXCEPTION 'Finance actor mismatch'; END IF;
END $$;
SELECT 'PASS Union 008 integrated persisted-state audit' AS result;
SELECT (SELECT count(*) FROM cloud_orders) AS orders,
       (SELECT count(*) FROM cloud_revisions) AS revisions,
       (SELECT count(*) FROM cloud_publications) AS publications,
       (SELECT count(*) FROM director_cash) AS cash_entries,
       (SELECT count(*) FROM director_subscription_events) AS subscription_events;
ROLLBACK;
