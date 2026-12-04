"""Isolated test-data pilot. Not a public service or a login system."""
from contextlib import contextmanager
from dataclasses import dataclass
import sqlite3
import uuid


@dataclass(frozen=True)
class Actor:
    """Issued by the trusted test harness, never parsed from request data."""
    role: str
    subject: str


class NotFound(LookupError):
    pass


class Conflict(ValueError):
    pass


class PilotOrders:
    def __init__(self, path):
        self.path = path
        with self.session() as db:
            db.execute("""
                CREATE TABLE IF NOT EXISTS pilot_orders (
                    id TEXT PRIMARY KEY, client TEXT NOT NULL,
                    request_key TEXT NOT NULL, brief TEXT NOT NULL,
                    status TEXT NOT NULL CHECK(status IN ('received', 'in_work')),
                    operator TEXT,
                    UNIQUE(client, request_key),
                    CHECK((status = 'received' AND operator IS NULL)
                          OR (status = 'in_work' AND operator IS NOT NULL))
                )
            """)

    @contextmanager
    def session(self):
        db = sqlite3.connect(self.path, isolation_level=None)
        db.row_factory = sqlite3.Row
        try:
            yield db
        finally:
            db.close()

    @staticmethod
    def require(actor, role):
        if not isinstance(actor, Actor) or actor.role != role or not actor.subject:
            raise PermissionError("Action unavailable for this role")

    @staticmethod
    def text(value, limit):
        if not isinstance(value, str) or not value.strip() or len(value) > limit:
            raise ValueError("Invalid text")
        return value.strip()

    def submit(self, actor, request_key, brief):
        self.require(actor, "client")
        key, brief = self.text(request_key, 128), self.text(brief, 2000)
        with self.session() as db:
            db.execute("BEGIN IMMEDIATE")
            row = db.execute(
                "SELECT id, brief FROM pilot_orders WHERE client=? AND request_key=?",
                (actor.subject, key),
            ).fetchone()
            if row:
                if row["brief"] != brief:
                    raise Conflict("Request key already used for a different brief")
                return row["id"]
            order_id = "MDN-" + uuid.uuid4().hex
            db.execute(
                "INSERT INTO pilot_orders VALUES (?, ?, ?, ?, 'received', NULL)",
                (order_id, actor.subject, key, brief),
            )
            db.commit()
            return order_id

    def status(self, actor, order_id):
        self.require(actor, "client")
        with self.session() as db:
            row = db.execute(
                "SELECT id, status FROM pilot_orders WHERE id=? AND client=?",
                (order_id, actor.subject),
            ).fetchone()
            if not row:
                raise NotFound("Order not found")
            return dict(row)

    def queue(self, actor):
        self.require(actor, "operator")
        with self.session() as db:
            return [dict(row) for row in db.execute(
                "SELECT id, brief, status, operator FROM pilot_orders "
                "WHERE status='received' OR operator=? ORDER BY rowid",
                (actor.subject,),
            )]

    def claim(self, actor, order_id):
        self.require(actor, "operator")
        with self.session() as db:
            db.execute("BEGIN IMMEDIATE")
            row = db.execute(
                "SELECT operator FROM pilot_orders WHERE id=?", (order_id,)
            ).fetchone()
            if not row:
                raise NotFound("Order not found")
            if row["operator"] not in (None, actor.subject):
                raise Conflict("Order already assigned")
            db.execute(
                "UPDATE pilot_orders SET operator=?, status='in_work' WHERE id=?",
                (actor.subject, order_id),
            )
            db.commit()

    def metrics(self, actor):
        self.require(actor, "owner")
        result = {"received": 0, "in_work": 0}
        with self.session() as db:
            result.update(db.execute(
                "SELECT status, count(*) FROM pilot_orders GROUP BY status"
            ).fetchall())
        return result
