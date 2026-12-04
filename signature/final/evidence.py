"""Validate all expected synthetic screenshot evidence; never infer visual quality."""
import hashlib,json,struct
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
SUITES={
 "signature-evidence":("gallery","receipt","desk"),
 "signature-gallery-evidence":("gallery","receipt","desk"),
 "signature-smart-evidence":("review","receipt"),
 "signature-command-evidence":("queue","studio","awaiting"),
 "signature-atelier-evidence":("studio",),
 "signature-live-evidence":("restore","published"),
 "signature-executive-evidence":("client","executive"),
 "signature-commercial-evidence":("access","restored"),
}
FORMATS=("contact","original","poster","winter","light","one")
def inspect(path,min_width=1):
    b=path.read_bytes()
    assert b[:8]==b"\x89PNG\r\n\x1a\n" and b[12:16]==b"IHDR",str(path)
    w,h=struct.unpack(">II",b[16:24])
    assert w>=min_width and h>0 and b[-8:-4]==b"IEND",str(path)
    return {"file":str(path.relative_to(ROOT)),"width":w,"height":h,"sha256":hashlib.sha256(b).hexdigest()}
def main():
    report=[]
    for directory,labels in SUITES.items():
        for engine in ("chromium","webkit"):
            for width in (320,390,768,1440):
                for label in labels:
                    report.append(inspect(ROOT/directory/f"{engine}-{width}-{label}.png",width))
    for directory in ("signature-gallery-evidence","signature-atelier-evidence"):
        for key in FORMATS:report.append(inspect(ROOT/directory/f"format-{key}.png"))
    assert len(report)==156
    out=ROOT/"signature-final-evidence";out.mkdir(exist_ok=True)
    (out/"browser-manifest.json").write_text(json.dumps({"screenshots":report,"scenario_configurations":64,"human_visual_approval":False},indent=2),encoding="utf-8")
    print("PASS 156 expected screenshot files, 64 scenario configurations; human visual review remains open")
if __name__=="__main__":main()
