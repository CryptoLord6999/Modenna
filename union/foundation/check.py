"""Union 001: all Native and Perfection files frozen; only explicit new files."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="068164d2b5102ff29cd7fa426840344267af3ad3"
ADDED={"union/foundation/contract.mjs","union/foundation/app.mjs","union/foundation/start.mjs","union/foundation/integration.test.mjs","union/foundation/check.py","docs/union-001-foundation.md",".github/workflows/union-foundation-001.yml"}
def git(*a):return subprocess.check_output(["git",*a],cwd=ROOT)
def tree(ref):return dict((p.split(b"\t",1)[1],p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
old,new=tree(BASE),tree("HEAD")
assert all(new.get(p)==v for p,v in old.items()),"Accepted file modified or removed"
assert {p.decode() for p in set(new)-set(old)}==ADDED,"Unexpected additions"
print("PASS Union additive foundation: original six templates and accepted Native/Perfection tree unchanged")
