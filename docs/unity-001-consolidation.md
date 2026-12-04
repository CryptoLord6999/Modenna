# Modenna Unity 001 — Consolidation

Decision C, 2026-12-05. Isolated branch; no deployment or changes to main.
Base: Night 04.12 (ff30378675421de86ce60ae80a92b48c730dbc81). One 002 (1eddb5dda114efe7813b45860df7dc78dd8d2259) is included unchanged at one-002/index.html. Pilot (8c5404f6db5e23efb7bcd254be56290251f4b7d9) contributes pilot/orders.py and its tests unchanged. The two divergent Pilot Flow 002 files are preserved under unity/legacy-pilot/ for historical reference, not executed as active tests. Night remains authoritative for the active Flow 002. All inherited blobs are locked by unity/baseline.json; no code was rewritten.

## Verification and release policy
Run python3 unity/check_baseline.py and python3 -m unittest discover -s pilot -p 'test_*.py' -v. This is a byte/mode preservation gate and pilot unit tests, not full browser acceptance. Existing workflows and tests are retained. Before future changes to a protected path, review the exact diff, preserve the original SHA, and explicitly approve a revised baseline with targeted regression tests. No release without actual browser testing and iPhone acceptance. No payment simulation may bypass the Quality Gateway. No public deployment of unfinished previews or client data.

## Unity 002
Inventory and import the five original Max card designs plus the three-contact one-page format without reconstructing from screenshots. Verify actual source assets, rights, renderer parity, photos and editable content. Maintain order/draft/approved snapshot separation. One 002, Studio 004 and Pilot are colocated, not yet connected to a shared database or working production flow.
