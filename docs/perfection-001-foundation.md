# Perfection 001 — Foundation

Board decision 022 / D. Scope: isolation, baseline, regression gate and rollback only. No product features or merge.

## Immutable reference
- Genesis 010 commit: 63b93abe3d4fd7ce2568f52415bc8ed2fe474d7e
- Original branch: modenna-os-prototype-001 (draft PR #2; untouched)
- Checkpoint branch: checkpoint/genesis-010 (do not advance)
- Development branch: modenna-perfection
- Original acceptance: https://github.com/CryptoLord6999/Modenna/actions/runs/47128301807 (121 checks passed, including 72 layout checks; no uncaught page errors). This is historical evidence for the exact baseline SHA, not a new test run.
- Both newly created branches compared identical to the baseline before Foundation documentation/CI changes.

## Reproduce acceptance
From a fresh checkout of the intended revision, run:
```sh
python -m pip install playwright==1.51.0
python -m playwright install chromium
python tests/genesis_010.py
```
On Linux CI install Chromium with --with-deps. The test uses isolated browser storage and demo records. It does not certify real billing, server authorization or production deployment.

## Safe rollback (non-destructive)
```sh
git fetch origin
git switch -c recovery/genesis-010 63b93abe3d4fd7ce2568f52415bc8ed2fe474d7e
```
Choose an unused recovery branch name if necessary. Commit or stash local work first. Do not reset, force-push, merge, or move the checkpoint branch. The SHA is authoritative; the checkpoint branch is a convenience pointer, not an enforced protected ref. Keep localStorage backups separately; a Git rollback does not roll back browser data.

## Gate
Keep original Genesis HTML, engine and tests unchanged. Run the existing acceptance suite on the pinned baseline and add separate tests for future Perfection variants. Do not begin 002 until Foundation control test is confirmed. Never merge without board authorization.
