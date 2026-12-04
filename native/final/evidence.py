"""Require every expected screenshot, validate PNG integrity and produce a hash manifest."""
from pathlib import Path
import struct,zlib,hashlib,json,gzip
ROOT=Path(__file__).resolve().parents[2]
def png(path):
    b=path.read_bytes()
    assert b[:8]==b"\x89PNG\r\n\x1a\n",path
    i=8;size=None;end=False;data=False
    while i<len(b):
        assert i+12<=len(b),path
        n=struct.unpack_from(">I",b,i)[0];t=b[i+4:i+8];j=i+8+n
        assert j+4<=len(b),path
        assert zlib.crc32(b[i+4:j])==struct.unpack_from(">I",b,j)[0],path
        if t==b"IHDR":
            assert i==8 and n==13,path
            size=struct.unpack_from(">II",b,i+8)
        if t==b"IDAT":data=True
        i=j+4
        if t==b"IEND":
            assert n==0 and i==len(b),path
            end=True;break
    assert size and data and end,path
    return {"size":list(size),"sha256":hashlib.sha256(b).hexdigest()}
records={}
for suite,states in {"shell":["overview","studio"],"components":["command","context"],"intelligence":["executive","client"]}.items():
    folder=ROOT/("native-"+suite+"-evidence")
    expected={f"{engine}-{width}-{state}.png" for engine in ("chromium","webkit") for width in (320,390,768,1440) for state in states}
    assert {p.name for p in folder.glob("*.png")}==expected,suite
    for name in sorted(expected):
        p=folder/name;r=png(p)
        assert r["size"][0]==int(name.split("-")[1]) and r["size"][1]>=844,name
        records[str(p.relative_to(ROOT))]=r
folder=ROOT/"native-experience-evidence"
expected={f"{engine}-390-{key}.png" for engine in ("chromium","webkit") for key in ("contact","original","poster","winter","light","one")}
assert {p.name for p in folder.glob("*.png")}==expected
for name in sorted(expected):
    p=folder/name;r=png(p);w,h=r["size"]
    assert 240<=w<=390 and 280<=h<=844,name
    records[str(p.relative_to(ROOT))]=r
assert len(records)==60
motion=ROOT/"native/shell/motion-runtime.js"
gz=len(gzip.compress(motion.read_bytes()));assert gz<=49152
out=ROOT/"native-final-evidence";out.mkdir(exist_ok=True)
(out/"manifest.json").write_text(json.dumps({"screenshots":records,"motion_gzip_bytes":gz,"scope":"synthetic lab evidence, not visual or commercial certification"},indent=2)+"\n")
print("PASS 60 PNG integrity checks; Motion gzip:",gz)
