"""Signature Release: keep the complete accepted Union 008 tree immutable."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="a3dee83ea9cf802bd34bbe5fd31a4b33ec65f492"
ADDED={"release/signature/command.js","release/signature/command.css","release/signature/assets.mjs","release/signature/start.mjs","release/signature/browser.py","release/signature/check.py","release/signature/evidence.py","docs/signature-release-001.md",".github/workflows/signature-release-001.yml"}
def git(*a):return subprocess.check_output(["git",*a],cwd=ROOT)
def tree(ref):return dict((p.split(b"\t",1)[1],p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
old,new=tree(BASE),tree("HEAD")
assert all(new.get(p)==v for p,v in old.items()),"Accepted Union 008 file modified or removed"
assert {p.decode() for p in set(new)-set(old)}==ADDED,"Unexpected additions"
print("PASS Signature Release 001: all accepted Union 008 files identical")
