# Modenna Native Union — Foundation 001
## Board decision
Chairman approved strategy C: preserve Perfection core and introduce Native OS as an opt-in interface layer. Dinar owns design direction; Alexander owns critical review (simulated board roles). Base checkpoint/native-acceptance-005, 068164d2b5102ff29cd7fa426840344267af3ad3; CI 47451011467 passed all six jobs. No changes to any previously accepted file.
## Integration contract and feature inventory
Server remains authoritative; navigation hints are never access checks. Existing sessionUser, list, getOrder, apply, getRevision, publication and director authorization remain untouched. Existing list limit 200 means visibleCount is not the true global total; mayBeTruncated signals a full page.
| Capability | Existing route | Actual authority / condition |
|---|---|---|
| Showroom and fitting, six original formats, photos and contacts | GET /client, / | Public; synthetic pilot warning |
| Passwordless first order | POST /api/guest-session, /api/orders | Same origin; client session; request key idempotency |
| Staff login, logout, identity | POST /api/login, /api/logout; GET /api/me | Core sessions, HttpOnly cookie; roles client/operator/owner |
| Recovery | /access; POST /api/access/issue, /api/access/recover | Existing recovery service, no client secret exposed by Union |
| Production and own orders | /desk; GET /api/orders, /api/orders/:id | Owner all, client own, operator assigned or unassigned redacted; list cap 200 |
| Claim | POST /api/orders/:id/actions | Operator, unassigned, expectedVersion |
| Atelier, fields/photos/objects, undo and draft | /studio?order=:id; POST /api/orders/:id/actions save | Assigned operator, in_work, version check; existing original editor |
| Review and quality | /review?order=:id; actions review/check/submit/return | Existing stage and assigned operator/owner/client checks; no new permissions |
| History and revisions | GET /api/orders/:id/revisions/:revision | Scoped; clients only submitted or approved revision |
| Approval | POST /api/orders/:id/actions approve | Owning client and correct submitted revision |
| Release / pause / reopen | GET/POST /api/orders/:id/publication | Owning client consent, approved immutable revision; pause client or owner; version checks |
| Public card, QR, vCard, NFC | /c/:slug and /qr.png, /contact.vcf, /nfc.ndef suffixes | Active public revision only; existing renderer |
| Client subscription status | GET /api/client/service/:id | Owning client only |
| Executive analytics and ledger | /director; GET /api/director/dashboard?from=...&to=... | Owner only, real DB, RUB integer kopecks, UTC |
| Cash and subscription events | POST /api/director/cash, /api/director/subscription | Owner, same origin, idempotency |
| Data integrity / backup | existing migrations, audit, restore tests | No new tables, no new migration, existing synthetic pilot only |
Original formats: contact, original, poster, winter, light, one. No new renderer, no template modification.
## Delivered in 001
New GET /api/union/context via unionApp: exact path, no query, existing session, allowed roles, read-only authorized list length, fixed role-specific links. No order ID, client name, token, login or financial data in payload. Client gets /client /desk /access; operator /desk; owner /director /desk. No duplicate auth or business rules. Other routes delegated unchanged to existing guestApp with commercial-recovery opt-in. Separate start.mjs requires MODENNA_UNION=1 in addition to existing MODENNA_PILOT=1, dedicated database and strong distinct pilot credentials. Not deployed. Old entrypoints remain unchanged. No paid dependency.
## Critical review
Foundation is not a new working visual shell. No UI, no role switcher or client-side state store yet. /api/union/context is an initial contract, not all capabilities and not a permission grant. Queue count is capped, multiple requests do not create a consistent transaction snapshot. Next iteration must handle expired session, abort/stale responses, load/error states, and preserve legacy paths; do not expose synthetic lab as real application. Real production operations remain server-owned. Physical iPhone and commercial approval not performed.
## Acceptance
Separate fresh PostgreSQL job tests guest sessions and scoped order creation, roles, malformed query, read-only method, invalid session, logout, unassigned redaction, owner authorization and old server without Union. Full inherited Native/Perfection CI retained. Gate includes new job. No deployment, merging or spending. On acceptance create checkpoint/union-foundation-001. Next: Union Shell 002, opt-in authenticated shell using this context and real existing routes; no migration of creative tools until scoped parity is proven.
