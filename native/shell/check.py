"""Native 001 scope gate: accepted Perfection and decision remain byte-identical."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="15002bd6639d2030c5fc697293e246c845746a5b"
ADDED={"native/shell/"+p for p in (".gitignore","index.html","shell.css","shell.js","motion.js","runtime-entry.js","package.json","check.py","browser.py")}
ADDED|={"docs/native-os-001-review.md",".github/workflows/native-shell-001.yml"}
def git(*a):return subprocess.check_output(["git",*a],cwd=ROOT)
def tree(ref):return dict((p.split(b"\t",1)[1].decode(),p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
old,new=tree(BASE),tree("HEAD")
assert all(new.get(p)==v for p,v in old.items()),"Accepted product changed"
assert set(new)-set(old)==ADDED,"Unexpected file scope"
print("PASS: original product and board decision unchanged; isolated Native Shell only")
