# Perfection 002 — UX Intelligence
Decision 022 / D. 2026-12-03. Audit only; no product code, data schema or workflow changes.
Baseline: Genesis 010 `63b93abe3d4fd7ce2568f52415bc8ed2fe474d7e`; Foundation `4da65cf2f098b0d9ad525a214c871c617c7f2123` (121/121 Chromium checks in https://github.com/CryptoLord6999/Modenna/actions/runs/47133904290).
Source: [modenna-os-010.html](https://github.com/CryptoLord6999/Modenna/blob/4da65cf2f098b0d9ad525a214c871c617c7f2123/prototypes/modenna-os-010.html), blob afca1ce24e482edb5b2305d16259f65b1434a722. Line references below refer to that pinned file.
Method: static source inspection, cognitive walkthrough with synthetic roles, explicit interaction traces. Not a live browser usability study; no user timing or actual conversion claims. Existing acceptance is functional, not a usability benchmark.

## Inventory and principles
12 workspaces (261,393); 8 order tabs, 7 for Identity (396–419); 4 display modes and 6 widget types (519–521); 5 header buttons and 4 primary dock routes + All (260,446,464). Existing search, priority rules, order workspace, finance, Design Memory, Quality Gateway and Delivery Engine must be reused. No new top-level workspace for editor or fast creation. Progressive disclosure, not deletion. One context-specific primary action; alternatives discoverable by keyboard, search or secondary menu. Keep explicit safety confirmations. Display roles are not access control.

## Synthetic walkthroughs
Operator: start shift -> choose task -> lead -> order -> profile -> payment -> Studio -> review -> quality -> local release -> physical fulfillment if applicable -> export. Director: start shift -> cash and MRR -> inspect overdue/blockers -> open exact order context -> inspect accounting -> end-of-day exceptions. Both use local demo data only. Hard cases: unpaid order, invalid QR, large photo, unsaved text, locked storage, missing stock, already released design, repeated subscription payment, empty list, many orders. These are proposed scenarios for later browser testing, not executed failures.

## UX problem map
P1 = high priority; P2 = moderate. All findings source-grounded; user impact remains a hypothesis.
| ID | Priority | Evidence / observed implementation | User friction | Recommendation / phase |
|---|---|---|---|---|
| U01 | P1 | 260–261,393,446,464: 12 global spaces; same navigation across modes; fixed dock | Too many destinations for routine work | 003 role-aware primary routes + All/search, preserve all 12 |
| U02 | P1 | 519–521,534–560: same top-three rules for all roles; operator preset includes cash; executive preset omits stock widget | Mixed responsibilities and hidden lower ranked work | 004/005 role-relevant queue; show all tasks on demand, maintain explanations |
| U03 | P1 | 399–404,413–424,548,584: recommendations route to order, default tab based on current workspace | Generic Open can require another tab and discovery | 003/004 deep-link to finance, studio, quality or touch without auto-mutation |
| U04 | P1 | 439–441,425: creation form lacks contact/format; default Hybrid; profile edit resets checks | Reenter context in profile after new order | 006 optional initial contact and format, preserve lead prefill and payment gate |
| U05 | P1 | 426,2649–2663: simplified preview plus real preview; two primary buttons Update preview and Save | Competing surfaces and commands | 007–010 one authoritative live canvas, Save primary; legacy fallback accessible |
| U06 | P1 | 2656–2659,2666–2696: photo file, numeric style settings, positional selects, separate text fields | Text editing, image positioning, reorder indirectly | 007–010 direct selection, inline text, drag/crop, accessible reorder; maintain tariff and module constraints |
| U07 | P1 | 2618,2635–2646,2678–2701,362–385: applied draft in memory; raw unsubmitted form edits not in draft; rerender replaces form | Risk of losing edits on tab switch/reload | 011 dirty state, draft autosave separate from approved version; explicit save/recovery and navigation guard |
| U08 | P1 | 417,425,2650,2738,2820–2824: stage>=4 editing blocked; published snapshot immutable | No normal revision path for post-release client correction | 011/012 new revision draft from release; preserve old snapshot/export until reapproval; design only, no weakening gate |
| U09 | P1 | 428,2773–2783,2834–2837: gate repeats 5 manual checks displayed separately; technical list includes failures | Redundant display, not duplicate validation | 012 show failed checks first and integrate checklist display; retain all five manual checks, confirmation, technical checks |
| U10 | P2 | 426,429,2830,2911–2914: export inside Studio/quality summary; 4 export types | Finding final package requires context | 004/012 one ZIP action at approved order; individual formats under secondary menu, no draft export |
| U11 | P2 | 260,451–454: theme, backup and restore in toolbar and search | Infrequent actions compete with new order | 003 group in Settings/data menu, keep restore accessible when locked |
| U12 | P1 | 561,565–577,641–650: 7/30/all cash filter but fixed 7-day chart; current MRR, all-order receivables and plan-fact | Periods differ; risk of misreading cash as profit | 005 clearly scope every KPI; keep exact ledger math, use same selected period for comparable chart or visibly label difference |
| U13 | P2 | 528,579–585: single preference object; mode switch resets widget preset | Personal layout lost on switching mode | 005 save preferences per mode separately; migrate non-destructively; mode is not authorization |
| U14 | P1 | 393: quality queue includes all active stages; Studio queue all active orders; 534–557 limits to 3 | Work not yet actionable mixed with ready work | 004 ready/blocked/waiting filters, keep full register and counts |
| U15 | P2 | 399–404,542–547,691–699: NFC, pack, shipment across order tabs; recommendations don't distinguish packing from shipment | Next action may be too broad | 004 route exact next valid step, preserve manual verification and return/scrap protections |
| U16 | P2 | 641–650,393: director cash, operations, tariff economics, forecast, journal all on finance page; analytics separate | Executive review mixed with data-entry forms | 005 executive summary + drill-down, keep journal and cost recording |
| U17 | P1 | 440,441,426: generic Next stage and Rework; release guards in qgRelease | User must understand stage semantics; rework resets checks | 004 contextual verb and blockers; explicit confirmation where necessary, no new automatic transition |
| U18 | P2 | 449–459,484–490: search lead opens reception not exact lead; order opens orders+summary | Search result not always actionable | 003 contextual target and focus, retain all existing results |

## Interaction baselines (source-derived, not measured)
Count one click/tap or command invocation, including a form submit; exclude typing, file chooser, scroll and selection of text unless stated. Start in indicated state with valid input; actual browser/keyboard traces can differ. Targets are proposals for 003–012, not achieved.
| Scenario | Current path / count | Target | Guard |
|---|---|---|---|
| Create order from new lead, start Dashboard | Intake -> submit lead -> convert -> submit order -> Profile -> save contact = 6 | <=4, with contact at creation | lead removal only on successful order creation |
| Record payment, start Dashboard with relevant NEXT 3 item | Open -> Finance -> submit payment = 3 | 2 | no auto-payment; exact kopecks |
| Change about text, start open Studio | open Content details -> focus text -> Save = 3, or 4 with explicit preview | <=2 direct select/edit + save (typing excluded) | validation, quality reset on saved change |
| Reorder two existing modules, start Studio with module details open | select first -> choose value -> select second -> choose value -> Save = 5 | <=2 reorder gesture + save | no duplicate modules; cover remains first |
| Approve saved valid design at stage 3 from Studio, all manual checks initially false | Quality -> five checks -> approve -> confirm = 8 | keep checks and explicit confirm; improve clarity, not count at cost of safety | technical and payment gates |
| Export full approved package from order Summary | Studio -> ZIP = 2 | 1 | approved snapshot only |
| Director inspect unpaid priority order from executive Dashboard | Open -> Finance = 2 | 1 | read-only navigation |
| Director change cash period and inspect journal from Dashboard | period select + choose -> Open finance -> period select + choose = 5 if periods initially differ | <=3 via synchronized scope or explicit drill-down | cash and MRR semantics unchanged |

## Proposed acceptance for next iterations
003: all 12 destinations accessible, contextual route correctly focuses desired tab; keyboard/focus restoration; no loss of current query/draft. 004: one primary operator action, full queue available, role-specific tasks and exact blockers, no bypass of payment/quality. 005: director can identify cash in/out, net cash, MRR (current), receivables (all orders), exceptions and their periods on one initial view; no claim of accounting profit without data. 006: optional profile data carried forward with lead, generate draft without external paid API. 007–010: direct editing of text, photo and layout with accessible keyboard/touch controls, tariff constraints, sandbox and responsive rendering. 011–012: dirty state/undo/redo, separate drafts, immutable approved exports, backup and migration tests. 013–015: test actual users and browser interaction counts at 1440/768/390 widths, both themes, keyboard-only and realistic larger datasets; report median and p90 task time, completion rate, errors and lost edits, compare with baseline; targets 60s generation, <=3 actions typical edit, <=15min guided onboarding are unvalidated hypotheses.
Priority order: U01/U03/U18 -> U02/U14/U17/U15 -> U12/U13/U16 -> U04 -> U05/U06 -> U07/U08 -> U09/U10. U11 with 003. Keep no-merge rule. Any product change needs its own iteration. Checkpoint branch and original PR must remain untouched. Commercial readiness is out of scope.
