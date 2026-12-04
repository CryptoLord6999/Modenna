-- Final coverage floor, after all eleven browser suites; disposable CI database only.
BEGIN TRANSACTION READ ONLY;
DO $$
BEGIN
 IF (SELECT count(*) FROM cloud_orders)<88 THEN RAISE EXCEPTION 'Missing Perfection browser order coverage'; END IF;
 IF (SELECT count(*) FROM cloud_publications)<16 THEN RAISE EXCEPTION 'Missing Perfection release coverage'; END IF;
 IF (SELECT count(*) FROM director_cash)<16 OR (SELECT count(*) FROM director_subscription_events)<16 THEN RAISE EXCEPTION 'Missing finance coverage'; END IF;
END $$;
SELECT 'PASS final Perfection coverage floor' AS result;
SELECT (SELECT count(*) FROM cloud_orders) AS orders,
       (SELECT count(*) FROM cloud_revisions) AS revisions,
       (SELECT count(*) FROM cloud_publications) AS publications,
       (SELECT count(*) FROM director_cash) AS cash_entries,
       (SELECT count(*) FROM director_subscription_events) AS subscription_events;
ROLLBACK;
