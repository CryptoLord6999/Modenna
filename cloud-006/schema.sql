CREATE TABLE IF NOT EXISTS cloud_users (
 id uuid PRIMARY KEY, login text UNIQUE NOT NULL, password_hash text NOT NULL,
 role text NOT NULL CHECK(role IN ('client','operator','owner')), active boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS cloud_sessions (
 token_hash text PRIMARY KEY, user_id uuid NOT NULL REFERENCES cloud_users(id),
 expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS cloud_sessions_expiry ON cloud_sessions(expires_at);
CREATE TABLE IF NOT EXISTS cloud_orders (
 id text PRIMARY KEY, client_id uuid NOT NULL REFERENCES cloud_users(id),
 operator_id uuid REFERENCES cloud_users(id), request_key text NOT NULL,
 state jsonb NOT NULL, version integer NOT NULL DEFAULT 0 CHECK(version >= 0),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(client_id,request_key)
);
CREATE INDEX IF NOT EXISTS cloud_orders_client ON cloud_orders(client_id,created_at);
CREATE INDEX IF NOT EXISTS cloud_orders_operator ON cloud_orders(operator_id,created_at);
CREATE TABLE IF NOT EXISTS cloud_revisions (
 order_id text NOT NULL REFERENCES cloud_orders(id), revision integer NOT NULL CHECK(revision>0),
 design jsonb NOT NULL, author_id uuid NOT NULL REFERENCES cloud_users(id), created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(order_id,revision)
);
CREATE TABLE IF NOT EXISTS cloud_audit (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 order_id text NOT NULL REFERENCES cloud_orders(id), actor_id uuid NOT NULL REFERENCES cloud_users(id),
 action text NOT NULL, version integer NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(order_id,version)
);
CREATE OR REPLACE FUNCTION cloud_reject_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'Immutable cloud history'; END $$;
DROP TRIGGER IF EXISTS cloud_revision_immutable ON cloud_revisions;
CREATE TRIGGER cloud_revision_immutable BEFORE UPDATE OR DELETE ON cloud_revisions FOR EACH ROW EXECUTE FUNCTION cloud_reject_mutation();
DROP TRIGGER IF EXISTS cloud_audit_immutable ON cloud_audit;
CREATE TRIGGER cloud_audit_immutable BEFORE UPDATE OR DELETE ON cloud_audit FOR EACH ROW EXECUTE FUNCTION cloud_reject_mutation();
