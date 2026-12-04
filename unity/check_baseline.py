"""Unity 001: fail closed on missing or changed inherited Git blobs."""
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
def main():
    data = json.loads((ROOT / "unity/baseline.json").read_text(encoding="utf-8"))
    raw = subprocess.check_output(["git", "ls-tree", "-r", "-z", "HEAD"], cwd=ROOT)
    actual = {}
    for entry in raw.split(b"\0"):
        if not entry:
            continue
        meta, path = entry.split(b"\t", 1)
        mode, kind, sha = meta.decode("ascii").split()
        if kind == "blob":
            actual[path.decode("utf-8")] = {"mode": mode, "sha": sha}
    errors = [p for p, expected in data["protected_files"].items() if actual.get(p) != expected]
    if errors:
        raise SystemExit("Protected baseline mismatch:\n" + "\n".join(errors))
    print(f"PASS: {len(data['protected_files'])} inherited blobs unchanged")

if __name__ == "__main__":
    main()
