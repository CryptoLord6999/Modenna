"""Signature 004 scope gate: only two new integration lines and explicit new files."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="612acac7d98ea4cfb57e4cac3dade381d4fb21d9"
ADDED={"signature/smart/experience.css","signature/smart/experience.js","signature/smart/render.mjs","signature/smart/check.py","signature/smart/browser.py","docs/signature-004-smart.md",".github/workflows/signature-004.yml"}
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
    expected=git("show",BASE+":"+TARGET).decode().replace("const read=p=>","import {renderSmart} from '../signature/smart/render.mjs';\nconst read=p=>",1).replace("page=await renderGallery(page);","page=await renderGallery(page);\npage=await renderSmart(page);",1)
    assert git("show","HEAD:"+TARGET).decode()==expected,"Only the two Smart integration lines may change"
    print(f"PASS {len(old)-1} unchanged paths; exactly two approved integration lines; {len(ADDED)} additions")
if __name__=="__main__":
    main()
