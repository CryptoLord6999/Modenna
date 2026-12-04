CREATE TABLE IF NOT EXISTS director_cash (
 id uuid PRIMARY KEY, actor_id uuid NOT NULL REFERENCES cloud_users(id),
 order_id text REFERENCES cloud_orders(id), kind text NOT NULL CHECK(kind IN ('income','expense')),
 category text NOT NULL CHECK(category IN ('setup','subscription','other_income','production','hosting','marketing','other_expense')),
 amount_kopecks bigint NOT NULL CHECK(amount_kopecks BETWEEN 1 AND 10000000000),
 booked_on date NOT NULL, note text NOT NULL CHECK(length(note)<=240),
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK((kind='income' AND category IN ('setup','subscription','other_income')) OR (kind='expense' AND category IN ('production','hosting','marketing','other_expense')))
);
CREATE TABLE IF NOT EXISTS director_subscription_events (
 id uuid PRIMARY KEY, order_id text NOT NULL REFERENCES cloud_orders(id),
 actor_id uuid NOT NULL REFERENCES cloud_users(id), status text NOT NULL CHECK(status IN ('active','paused','cancelled')),
 monthly_kopecks bigint NOT NULL CHECK(monthly_kopecks BETWEEN 0 AND 10000000000),
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK(status<>'active' OR monthly_kopecks>0)
);
CREATE INDEX IF NOT EXISTS director_cash_date ON director_cash(booked_on);
CREATE INDEX IF NOT EXISTS director_subscription_latest ON director_subscription_events(order_id,created_at DESC,id DESC);
DROP TRIGGER IF EXISTS director_cash_immutable ON director_cash;
CREATE TRIGGER director_cash_immutable BEFORE UPDATE OR DELETE ON director_cash FOR EACH ROW EXECUTE FUNCTION cloud_reject_mutation();
DROP TRIGGER IF EXISTS director_subscription_immutable ON director_subscription_events;
CREATE TRIGGER director_subscription_immutable BEFORE UPDATE OR DELETE ON director_subscription_events FOR EACH ROW EXECUTE FUNCTION cloud_reject_mutation();

-- Support range filters used by Director OS.
CREATE INDEX IF NOT EXISTS cloud_orders_created_at ON cloud_orders(created_at);
CREATE INDEX IF NOT EXISTS cloud_audit_created_at ON cloud_audit(created_at);
