# Night candidate: release handoff audit, 4 December 2026

This is a preparation note, not visual acceptance, a release, or permission to connect a commercial system.

The browser-only candidate keeps the original request and the operator draft distinct. A swipe request can open Mobile Studio through the same test order ID; the working preview and the original request preview share the original renderer. The editorial and compact layouts remain distinct previews. Session storage in a single tab is not shared accounts, a queue, authorization, or durable client storage.

## Existing Genesis 010 contracts to preserve

- Order names/roles and main contact are fields of the order (`sbData`), not mutable extras on `Design Memory`. Design versions must use the exact allowed keys; `dsValid` accepts JPEG/PNG/WebP data URLs up to **700,000 characters**, while the night sandbox accepts up to 1,000,000. The bridge must re-encode or reject oversized photos explicitly, without discarding the original.
- `SB_FORMAT` exposes Swipe, Classic and Hybrid. Swipe can be mapped to the original engine once accepted. Classic/Hybrid must not silently replace the accepted editorial and compact compositions. Capture visual fixtures and add explicit renderer IDs before agreeing how their releases are serialized.
- `dmSave` creates a saved design revision and resets quality checks. `qgEvaluate` checks saved design, unsaved edits, existing technical/manual checks and the existing payment field. Don't set a paid flag as a shortcut. An isolated path can use synthetic inputs only; no payment or external communications.
- `qgRelease` freezes one approved revision. `deSnapshot` and `deFiles` export from it, not from the working draft. Keep a negative test that a subsequent draft or a wrong order ID cannot change the approved artifact; require a new explicit approval to issue a new revision.
- Existing browser smoke tests use emulated mobile viewports. On real iPhone Safari verify the original photo, long name, keyboard dismissal, previous/next screen, switching from work to original, reopening the same test order, and a return that preserves the draft. Do not mark visual acceptance by timer.

After visual acceptance, start with one swipe order using the existing Studio, Design Memory and Quality Gateway. Keep the two new layouts out of release until their own rendering/parity checks pass.
