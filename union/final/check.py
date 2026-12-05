"""Final freeze: no existing product, test, or configuration file may change."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="dd453cba68532f84dd36fb29d8ce72903be2e210"
ADDED={"union/final/browser.py","union/final/check.py","union/final/integrity.sql","union/final/evidence.py","docs/union-008-perfection.md",".github/workflows/union-perfection-008.yml"}
def git(*a):return subprocess.check_output(["git",*a],cwd=ROOT)
def tree(ref):return dict((p.split(b"\t",1)[1],p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
old,new=tree(BASE),tree("HEAD")
assert all(new.get(p)==v for p,v in old.items()),"Accepted file modified or removed"
assert {p.decode() for p in set(new)-set(old)}==ADDED,"Unexpected additions"
print("PASS Union 008 feature freeze: all accepted files identical")
