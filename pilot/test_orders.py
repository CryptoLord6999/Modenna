import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from threading import Barrier

from orders import Actor, Conflict, NotFound, PilotOrders


class PilotOrdersTest(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.path = Path(self.directory.name) / "pilot.sqlite"
        self.orders = PilotOrders(self.path)
        self.client = Actor("client", "client-a")
        self.other = Actor("client", "client-b")
        self.operator = Actor("operator", "operator-a")
        self.owner = Actor("owner", "owner-a")

    def test_one_order_across_three_roles_and_restart(self):
        order = self.orders.submit(self.client, "request-a", "Test card brief")
        self.assertEqual(self.orders.status(self.client, order),
                         {"id": order, "status": "received"})
        self.assertEqual(self.orders.queue(self.operator)[0]["id"], order)
        self.assertEqual(self.orders.metrics(self.owner), {"received": 1, "in_work": 0})
        self.orders.claim(self.operator, order)
        self.orders = PilotOrders(self.path)
        self.assertEqual(self.orders.status(self.client, order)["status"], "in_work")
        self.assertEqual(self.orders.metrics(self.owner), {"received": 0, "in_work": 1})

    def test_separate_client_scopes_and_role_permissions(self):
        order = self.orders.submit(self.client, "same-key", "Client A")
        other_order = self.orders.submit(self.other, "same-key", "Client B")
        self.assertNotEqual(order, other_order)
        with self.assertRaises(NotFound):
            self.orders.status(self.other, order)
        with self.assertRaises(PermissionError):
            self.orders.claim(self.client, order)
        with self.assertRaises(PermissionError):
            self.orders.queue(self.client)
        with self.assertRaises(PermissionError):
            self.orders.queue(self.owner)
        with self.assertRaises(PermissionError):
            self.orders.metrics(self.operator)
        with self.assertRaises(PermissionError):
            self.orders.submit(self.operator, "new", "Brief")

    def test_concurrent_retry_creates_one_order(self):
        gate = Barrier(2)
        def submit(_):
            gate.wait(timeout=5)
            return self.orders.submit(self.client, "same-key", "Same brief")
        with ThreadPoolExecutor(max_workers=2) as pool:
            first, second = list(pool.map(submit, range(2)))
        self.assertEqual(first, second)
        with self.assertRaises(Conflict):
            self.orders.submit(self.client, "same-key", "Different brief")
        self.assertEqual(self.orders.metrics(self.owner)["received"], 1)

    def test_two_operators_cannot_claim_same_order(self):
        order = self.orders.submit(self.client, "request-a", "Brief")
        operator_b = Actor("operator", "operator-b")
        gate = Barrier(2)
        def claim(actor):
            gate.wait(timeout=5)
            try:
                self.orders.claim(actor, order)
            except Conflict:
                return None
            return actor
        with ThreadPoolExecutor(max_workers=2) as pool:
            a, b = list(pool.map(claim, (self.operator, operator_b)))
        self.assertEqual(sum(actor is not None for actor in (a, b)), 1)
        winner, loser = (a, operator_b) if a else (b, self.operator)
        self.orders.claim(winner, order)
        self.assertEqual(self.orders.queue(winner)[0]["operator"], winner.subject)
        self.assertEqual(self.orders.queue(loser), [])
        self.assertEqual(self.orders.metrics(self.owner)["in_work"], 1)

    def test_invalid_input_and_unknown_order_leave_state_unchanged(self):
        with self.assertRaises(ValueError):
            self.orders.submit(self.client, "request-a", "   ")
        with self.assertRaises(NotFound):
            self.orders.claim(self.operator, "missing")
        self.assertEqual(self.orders.metrics(self.owner), {"received": 0, "in_work": 0})


if __name__ == "__main__":
    unittest.main()
