"""Union 002: preserve complete accepted 001 tree, including all Native/Perfection files."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="af9fdbf137cbecabbbbb01a8c977ae1b2fa160a1"
ADDED={"union/shell/app.mjs","union/shell/index.html","union/shell/shell.css","union/shell/shell.js","union/shell/start.mjs","union/shell/browser.py","union/shell/check.py","docs/union-002-shell.md",".github/workflows/union-shell-002.yml"}
def git(*a):return subprocess.check_output(["git",*a],cwd=ROOT)
def tree(ref):return dict((p.split(b"\t",1)[1],p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
old,new=tree(BASE),tree("HEAD")
assert all(new.get(p)==v for p,v in old.items()),"Accepted file modified or removed"
assert {p.decode() for p in set(new)-set(old)}==ADDED,"Unexpected additions"
print("PASS Union 002 additive scope and all accepted 001 files")
