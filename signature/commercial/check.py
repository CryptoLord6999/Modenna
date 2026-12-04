"""Signature 009: all accepted 008 files immutable except exact opt-in adapters."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="bb9fe600a2fd751194e13320b104b47338d0a73b"
ADDED={"signature/commercial/"+p for p in ("recovery.mjs","routes.mjs","render.mjs","access.html","access.css","access.js","start.mjs","backup.sh","restore-test.sh","browser.py","recovery.test.mjs","check.py")}|{"docs/signature-009-commercial.md",".github/workflows/signature-009.yml"}
EDITS={
"signature/command/render.mjs":[("const read=p=>","import {applyAccess} from '../commercial/render.mjs';\nconst read=p=>"),("export async function commandRoutes(){","export async function commandRoutes({commercial=false}={}){"),("[applyClient(applyLive(applyCommand(html))),","[commercial?applyAccess(applyClient(applyLive(applyCommand(html)))):applyClient(applyLive(applyCommand(html))),")],
"cloud-010/guest.mjs":[("const read=p=>","import {accessRoutes} from '../signature/commercial/routes.mjs';\nimport {rate} from '../signature/commercial/recovery.mjs';\nconst read=p=>"),("const command=await commandRoutes();","const command=await commandRoutes({commercial:!!opts.signatureCommercial});\nconst access=opts.signatureCommercial?await accessRoutes(db,opts):null;"),("if(command(req,res,path))return;","if(access&&await access(req,res,path))return;\nif(command(req,res,path))return;"),("try{\nconst secret=randomBytes","try{\nif(opts.signatureCommercial)await rate(db,'guest-create',60,30);\nconst secret=randomBytes")]
}
def git(*args):return subprocess.check_output(["git",*args],cwd=ROOT)
def tree(ref):return dict((p.split(b"\t",1)[1].decode(),p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
def main():
    subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
    old,new=tree(BASE),tree("HEAD")
    assert set(old)<=set(new)
    assert {p for p in old if old[p]!=new[p]}==set(EDITS)
    assert set(new)-set(old)==ADDED,(set(new)-set(old),ADDED)
    for target,pairs in EDITS.items():
        assert old[target].split()[:2]==new[target].split()[:2]
        expected=git("show",BASE+":"+target).decode()
        for a,b in pairs:
            assert expected.count(a)==1,(target,a)
            expected=expected.replace(a,b)
        assert git("show","HEAD:"+target).decode()==expected,target
    print(f"PASS {len(old)-len(EDITS)} unchanged paths and exact opt-in Commercial integration")
if __name__=="__main__":main()
