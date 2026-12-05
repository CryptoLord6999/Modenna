"""Visual Excellence: preserve accepted 001 and Union 008 tree exactly."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="1abc0538254feb4afc951b3d07574c1caf80c19e"
ADDED={"release/visual/command.js","release/visual/command.css","release/visual/gallery.css","release/visual/atelier.css","release/visual/executive.css","release/visual/assets.mjs","release/visual/start.mjs","release/visual/browser.py","release/visual/check.py","release/visual/evidence.py","docs/signature-release-002.md",".github/workflows/signature-release-002.yml"}
def git(*a):return subprocess.check_output(["git",*a],cwd=ROOT)
def tree(ref):return dict((p.split(b"\t",1)[1],p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
old,new=tree(BASE),tree("HEAD")
assert all(new.get(p)==v for p,v in old.items()),"Accepted Signature 001 file modified or removed"
assert {p.decode() for p in set(new)-set(old)}==ADDED,"Unexpected additions"
print("PASS Visual Excellence 002: all accepted Signature 001 files identical")
