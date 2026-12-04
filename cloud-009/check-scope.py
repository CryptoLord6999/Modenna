from pathlib import Path
import subprocess
base='56b75a54d87b5949f60d8583f1feb629efb04c9b'
allowed={'cloud-007/publication.mjs','cloud-007/publication.test.mjs','cloud-007/desk.js','cloud-008/server.mjs','cloud-008/ui.js','cloud-006/service.mjs','cloud-008/schema.sql','cloud-006/backup.sh','cloud-008/integration.test.mjs','cloud-008/browser-test.py','.github/workflows/unity-009.yml','docs/unity-009-audit.md'}
changes=subprocess.check_output(['git','diff','--name-only',base,'HEAD'],text=True).splitlines()
unexpected=[p for p in changes if p not in allowed and not p.startswith('cloud-009/')]
assert not unexpected,unexpected
assert not subprocess.check_output(['git','diff','--diff-filter=D','--name-only',base,'HEAD'],text=True).strip(),'Deleted files'
print('Only approved stabilization changes:',len(changes))
