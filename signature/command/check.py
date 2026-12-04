"""Signature 005 scope gate: only three integration lines and explicit additions."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="1dd039baf610b6f8000335b176e12a89a865052d"
ADDED={"signature/command/command.css","signature/command/command.js","signature/command/render.mjs","signature/command/check.py","signature/command/browser.py","docs/signature-005-command.md",".github/workflows/signature-005.yml"}
TARGET="cloud-010/guest.mjs"
def git(*args):
    return subprocess.check_output(["git",*args],cwd=ROOT)
def tree(ref):
    return dict((p.split(b"\t",1)[1].decode(),p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
def main():
    subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
    old,new=tree(BASE),tree("HEAD")
    assert set(old)<=set(new),"Deleted inherited paths"
    assert {p for p in old if old[p]!=new[p]}=={TARGET},"Unapproved inherited changes"
    assert set(new)-set(old)==ADDED,"Unapproved or missing additions"
    assert old[TARGET].split()[:2]==new[TARGET].split()[:2],"Mode/type changed"
    expected=git("show",BASE+":"+TARGET).decode().replace("const read=p=>","import {commandRoutes} from '../signature/command/render.mjs';\nconst read=p=>",1).replace("page=await renderSmart(page);","page=await renderSmart(page);\nconst command=await commandRoutes();",1).replace("const path=new URL(req.url,'http://local').pathname;","const path=new URL(req.url,'http://local').pathname;\nif(command(req,res,path))return;",1)
    assert git("show","HEAD:"+TARGET).decode()==expected,"Only the three Command integration lines may change"
    print(f"PASS {len(old)-1} unchanged paths; three approved integration lines; {len(ADDED)} additions")
if __name__=="__main__":
    main()
