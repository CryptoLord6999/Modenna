"""Signature 008: exact opt-in integration, otherwise immutable accepted 007 tree."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="bd7dcdcc5eb95049b90cb226e762a63de92195b0"
ADDED={"signature/executive/executive.css","signature/executive/executive.js","signature/executive/client.css","signature/executive/client.js","signature/executive/render.mjs","signature/executive/service.mjs","signature/executive/browser.py","signature/executive/check.py","docs/signature-008-executive.md",".github/workflows/signature-008.yml"}
EDITS={
"signature/command/browser.py":[("                assert g.locator(\"body\").get_attribute(\"data-mdn-surface\") is None","                # Signature 008 has a separate client surface; Command remains operator-only.\n                expect(g.locator(\"body\")).to_have_attribute(\"data-mdn-surface\",\"client\")\n                expect(g.locator(\"#command-summary\")).to_be_hidden()")],
"cloud-008/server.mjs":[("const read=p=>","import {applyExecutive,executiveAssets} from '../signature/executive/render.mjs';\nconst read=p=>"),("server.removeAllListeners('request');server.on('request'","const executive=opts.signatureExecutive?await executiveAssets():null;server.removeAllListeners('request');server.on('request'"),("if(p==='/director'||p.startsWith('/api/director/'))","if(executive&&m==='GET'&&p==='/signature-executive.css')return send(res,200,executive.css,'text/css; charset=utf-8');if(executive&&m==='GET'&&p==='/signature-executive.js')return send(res,200,executive.js,'text/javascript; charset=utf-8');if(p==='/director'||p.startsWith('/api/director/'))"),("return send(res,200,html,'text/html; charset=utf-8');","return send(res,200,executive?applyExecutive(html):html,'text/html; charset=utf-8');")],
"signature/command/render.mjs":[("const read=p=>","import {applyClient,executiveAssets} from '../executive/render.mjs';\nconst read=p=>"),(" const routes=new Map(["," const executive=await executiveAssets();\n const routes=new Map(["),("[applyLive(applyCommand(html)),","[applyClient(applyLive(applyCommand(html))),"),("  ['/signature-live.css'","  ['/signature-client.css',[executive.clientCss,'text/css; charset=utf-8']],\n  ['/signature-client.js',[executive.clientJs,'text/javascript; charset=utf-8']],\n  ['/signature-live.css'")],
"cloud-010/guest.mjs":[("const read=p=>","import {clientService} from '../signature/executive/service.mjs';\nconst read=p=>"),("signatureAtelier:true","signatureAtelier:true,signatureExecutive:true"),("if(command(req,res,path))return;","if(command(req,res,path))return;\nif(req.method==='GET'&&path.startsWith('/api/client/service/'))return json(res,200,await clientService(db,await sessionUser(db,cookieToken(req)),path.slice('/api/client/service/'.length)));")]
}
def git(*args):return subprocess.check_output(["git",*args],cwd=ROOT)
def tree(ref):return dict((p.split(b"\t",1)[1].decode(),p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
def main():
    subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
    old,new=tree(BASE),tree("HEAD")
    assert set(old)<=set(new)
    assert {p for p in old if old[p]!=new[p]}==set(EDITS)
    assert set(new)-set(old)==ADDED
    for target,pairs in EDITS.items():
        assert old[target].split()[:2]==new[target].split()[:2]
        expected=git("show",BASE+":"+target).decode()
        for a,b in pairs:
            assert expected.count(a)==1,(target,a)
            expected=expected.replace(a,b)
        assert git("show","HEAD:"+target).decode()==expected,target
    print(f"PASS {len(old)-len(EDITS)} unchanged paths and exact Executive integration")
if __name__=="__main__":main()
