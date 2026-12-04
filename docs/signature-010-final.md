# Modenna Signature 010 — Final Acceptance
Status: acceptance candidate, not approved for commercial launch. Base: d4a78769dbc5f33094da77830f36fdd97a159b99, accepted Signature 009 CI 47431162795. Rollback: checkpoint/signature-009. No deployment, merge or expenditure authorized.

## Acceptance scope
Feature freeze: every accepted path, byte and file mode from 009 must remain unchanged. The only six additions are the final tree gate, evidence manifest generator, read-only database audit, final acceptance protocol, board agenda and CI workflow. Inherited 009 test suites rerun without edits. The previously attempted single combined browser script was not committed; coverage instead uses existing real browser scenarios plus a cross-suite database integrity audit. This does not claim that every stage was tested in one individual customer journey on the new opt-in entry point.

| Requirement | Automated evidence | Additional gate |
|---|---|---|
| First order without password | baseline, Gallery, Smart | Timed human test |
| All six original design formats | Gallery and Atelier | Human visual inspection of each |
| Operator assignment, editing, quality | Command, Atelier | Human operator usability |
| Approval, immutable revision, publication, pause | Live | Real QR scan and NFC read |
| Director and client role isolation, cash and MRR | Executive and inherited APIs | Real business process |
| Cross-device one-use recovery | Commercial | Recovery instruction comprehension |
| Encrypted database backup and restore | Commercial restore drill | Independent offsite restore |
| Responsive visual system | Design Foundation and 64 browser configurations | Physical iPhone Safari / desktop |
| Data integrity | Read-only cross-suite database audit | Actual deployment check |

CI must complete every job successfully. No P0/P1 findings in tested paths. All expected 156 synthetic screenshot files (64 scenario configurations plus six formats in two suites) must be present, with a SHA-256 manifest. Screenshot presence is not visual approval or visual-difference analysis. Design lab provides additional screenshots. Preserve immutable checkpoints 001–009; create checkpoint/signature-010 only after green CI. Do not equate passing CI with a commercial security certification.

## Manual acceptance rubric
Five categories (0–20 each): typography, composition, distinctive identity, usability, accessibility. Record evidence and reviewer for each; pass MQI >=90/100 and no critical issue. No scores assigned before inspection. Review Gallery, Command, Atelier, Executive, Client and all six card formats on iPhone Safari and desktop. Test actual tapping, scrolling, photo crop, form errors, approving and pausing. Use synthetic data only. Measure human order submission and simple card production (targets <=2 min / <=5 min; not measured). Verify QR from a second device and real NFC tag; downloadable QR/NDEF files alone are insufficient.

## Release gate
Synthetic demo only until production provisioning, approved durable database and offsite encrypted backups, verified restore, jurisdiction/privacy/consent/retention review, data export/deletion workflow, production throttling and monitoring, independent security assessment, real-device/manual MQI and commercial acceptance. Current startup explicitly refuses non-pilot accounts; manual financial registry is not a payment system. Free Render database must not receive real customer data. Known equivalent-save redundant revision issue remains documented. No deployment or infrastructure modification in 010.
