CREATE TABLE IF NOT EXISTS cloud_publications (
 order_id text PRIMARY KEY REFERENCES cloud_orders(id),
 slug text UNIQUE NOT NULL CHECK(slug ~ '^[A-Za-z0-9_-]{22}$'),
 revision integer NOT NULL,
 active boolean NOT NULL DEFAULT true,
 approved_by uuid NOT NULL REFERENCES cloud_users(id),
 updated_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(order_id,revision) REFERENCES cloud_revisions(order_id,revision)
);
CREATE TABLE IF NOT EXISTS cloud_publication_events (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 order_id text NOT NULL REFERENCES cloud_orders(id),
 revision integer NOT NULL,
 actor_id uuid NOT NULL REFERENCES cloud_users(id),
 action text NOT NULL CHECK(action IN ('publish','pause','reopen')),
 created_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(order_id,revision) REFERENCES cloud_revisions(order_id,revision)
);
DROP TRIGGER IF EXISTS cloud_publication_events_immutable ON cloud_publication_events;
CREATE TRIGGER cloud_publication_events_immutable BEFORE UPDATE OR DELETE ON cloud_publication_events
FOR EACH ROW EXECUTE FUNCTION cloud_reject_mutation();
