# Modenna Signature 001 — Foundation
Decision C, approved by the chair. Scope: acceptance infrastructure and evidence only, no product redesign, no data/schema/config changes, no deployment.
Immutable reference commit: `68c30a03d3c720982f9f5923012c4fb7d8b69bfc`, branch `checkpoint/unity-010-passwordless` (reference branch by convention, not a server-enforced protected branch). Development: `modenna-signature-001`. Keep all earlier branches, tags, files and services. Existing live service remains on `modenna-unity-010`. No merge, force push, or paid resources.

## Functional inventory and evidence
| Capability | Baseline source | Verification |
|---|---|---|
| Showroom, fitting, guest submission, seven-day browser session | spatial/client-004, cloud-010/guest.mjs, guest-client.js | pilot.test.mjs, signature/browser_baseline.py |
| Health and authentication, staff login/logout, role isolation, order CRUD/state transitions | cloud-006 | cloud-006 test, pilot.test.mjs |
| Operator queue, take order, workspace, versioned design and review | spatial/operator-005, cloud-007 | orders.test.mjs, cloud-007 test and browser, cloud-009 browser |
| Template editor, contact fields, media, composition, export | unity/templates, spatial/studio-005 | template/studio browser tests and deterministic build; original Max source fidelity requires manual comparison in 006 |
| Quality checklist, review, approval, immutable publication, pause, QR/vCard/NFC data | cloud-007 | publication tests and browser, cloud-009 browser |
| Director dashboard, cash, subscription accounting | cloud-008 | integration and browser tests |
| Persistence, backup and restoration, performance, dependency audit | cloud-006, cloud-009 | restore-test.sh, performance.mjs, npm audits |
| Role routes /client, /desk, /director, /health; guest endpoint POST /api/guest-session; login/logout/me/orders | cloud-006 through cloud-010 | inherited suites and actual guest browser baseline |
| Existing prototypes and earlier releases | entire pinned Git tree and prior refs | exact mode/type/object inventory generated from Git; no preexisting path changed |
Full route/template/asset inventory is generated as a Git tree manifest; it is not a claim that every route or historical design has independently been visually inspected. Existing source fixtures use synthetic data only. Do not copy real customer information to CI.

## Zero Regression 2.0
1. Compare complete tree to pinned baseline (mode, kind, object ID), fail on deletion/change or additions outside Foundation allowlist. Guard checks itself against changed, deleted, mode-changed and unexpected paths.
2. Run inherited full Unity regression in one isolated PostgreSQL instance; run exact pilot API suite and actual guest browser suite in separate isolated CI instances. Historical change-scope assertions apply to their original refs only.
3. Save manifest, inherited visual screenshots and actual guest screenshots as CI artifacts. Review screenshots manually on iPhone and desktop before acceptance; Chromium/WebKit emulation is not a physical device.
4. Zero P0/P1, all mandatory tests passing, no functional loss, no publication corruption, rollback reference verified. Do not mark visual or commercial acceptance from test results alone.
5. For later iterations, create a new branch from accepted commit, define exact per-iteration allowlist and invariant checks before edits, compare prior public output and API contracts, exercise state transitions, and retain every accepted commit. Foundation's additions-only guard is specific to 001; later approved changes require a new scoped guard rather than weakening it silently.
6. Rollback: continue using existing live Unity 010 and its pinned commit; abandon isolated Signature branch if acceptance fails. No destructive DB rollback or real data changes. Future migration requires verified backup/restore and reversible rollout.
7. Production remains prohibited: disposable free database, guest cap 100, no lost-cookie/cross-device recovery, synthetic identities, no real payments, no personal data. Security/privacy, durable storage, physical NFC and explicit go-live approval are separate gates.

## Scope of ten approved stages
001 Foundation; 002 Dinar Design Foundation; 003 Gallery; 004 Smart Experience; 005 Command; 006 Atelier (five original Max formats); 007 Live & Quality; 008 Executive & Client; 009 Commercial Readiness; 010 Final Acceptance. Do not begin 002 before 001 checks pass and remaining manual acceptance is explicitly tracked.
