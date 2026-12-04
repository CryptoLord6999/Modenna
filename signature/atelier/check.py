"""Signature 006 scope: exact opt-in integration; every other inherited blob unchanged."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="d1fb7f8b84687ac6665ab41c56ffb933b2c310e7"
ADDED={"signature/atelier/atelier.css","signature/atelier/atelier.js","signature/atelier/render.mjs","signature/atelier/check.py","signature/atelier/browser.py","docs/signature-006-atelier.md",".github/workflows/signature-006.yml"}
TARGETS={"cloud-007/server.mjs","cloud-010/guest.mjs"}
def git(*args):
    return subprocess.check_output(["git",*args],cwd=ROOT)
def tree(ref):
    return dict((p.split(b"\t",1)[1].decode(),p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
def main():
    subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
    old,new=tree(BASE),tree("HEAD")
    assert set(old)<=set(new),"Deleted inherited paths"
    assert {p for p in old if old[p]!=new[p]}==TARGETS,"Unapproved inherited changes"
    assert set(new)-set(old)==ADDED,"Unapproved or missing additions"
    for p in TARGETS:assert old[p].split()[:2]==new[p].split()[:2],"Mode/type changed"
    p="cloud-007/server.mjs"
    expected=git("show",BASE+":"+p).decode().replace("const read=p=>","import {atelierAssets} from '../signature/atelier/render.mjs';\nconst read=p=>",1).replace("export async function makeApp(db,opts){","export async function makeApp(db,opts){\nconst atelier=opts.signatureAtelier?await atelierAssets():null;",1).replace("return send(res,studioPage(order))","const page=studioPage(order);return send(res,atelier?atelier(page):page)",1)
    assert git("show","HEAD:"+p).decode()==expected
    p="cloud-010/guest.mjs"
    expected=git("show",BASE+":"+p).decode().replace("await directorApp(db,opts)","await directorApp(db,{...opts,signatureAtelier:true})",1)
    assert git("show","HEAD:"+p).decode()==expected
    print(f"PASS {len(old)-2} unchanged paths; exact opt-in integration; {len(ADDED)} additions")
if __name__=="__main__":
    main()
