"""Freeze Native OS 004: acceptance adds only audit and CI files."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="e896d9d5114392e2dde81497f2b6fe264e691f23"
ADDED={"native/final/check.py","native/final/evidence.py","docs/native-os-005-acceptance.md",".github/workflows/native-acceptance-005.yml"}
def git(*a):return subprocess.check_output(["git",*a],cwd=ROOT)
def tree(ref):return dict((p.split(b"\t",1)[1],p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
old,new=tree(BASE),tree("HEAD")
assert all(new.get(p)==v for p,v in old.items()),"Accepted file modified or removed"
assert {p.decode() for p in set(new)-set(old)}==ADDED,"Unexpected additions"
print("PASS immutable Native 004 tree, all six original layouts, production and prior test sources")
