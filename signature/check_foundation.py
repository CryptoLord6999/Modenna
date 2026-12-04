"""Signature 001: immutable Git baseline; additions only in this iteration."""
import argparse
import json
import subprocess
from pathlib import Path

BASE = "68c30a03d3c720982f9f5923012c4fb7d8b69bfc"
ROOT = Path(__file__).resolve().parents[1]
ALLOWED = {
    "signature/check_foundation.py",
    "signature/browser_baseline.py",
    "docs/signature-001-foundation.md",
    ".github/workflows/signature-001.yml",
}

def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT)

def tree(ref):
    result = {}
    for record in git("ls-tree", "-r", "-z", ref).split(b"\0"):
        if record:
            meta, path = record.split(b"\t", 1)
            mode, kind, oid = meta.decode("ascii").split()
            result[path.decode("utf-8")] = {"mode": mode, "kind": kind, "oid": oid}
    return result

def violations(base, head):
    changed = sorted(p for p, item in base.items() if head.get(p) != item)
    unexpected = sorted((set(head) - set(base)) - ALLOWED)
    return changed, unexpected

def self_test():
    item = {"mode": "100644", "kind": "blob", "oid": "a"}
    original = {"legacy.html": item}
    assert violations(original, original) == ([], [])
    assert violations(original, {}) == (["legacy.html"], [])
    assert violations(original, {"legacy.html": {**item, "oid": "b"}})[0]
    assert violations(original, {"legacy.html": {**item, "mode": "100755"}})[0]
    assert violations(original, {**original, "unapproved.js": item})[1]
    assert violations(original, {**original, "signature/check_foundation.py": item}) == ([], [])

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--manifest", type=Path)
    args = parser.parse_args()
    self_test()
    subprocess.run(["git", "merge-base", "--is-ancestor", BASE, "HEAD"], cwd=ROOT, check=True)
    base, head = tree(BASE), tree("HEAD")
    changed, unexpected = violations(base, head)
    missing = sorted(ALLOWED - set(head))
    if changed or unexpected or missing:
        raise SystemExit(f"FAIL changed/deleted={changed}; unapproved additions={unexpected}; missing={missing}")
    if args.manifest:
        args.manifest.parent.mkdir(parents=True, exist_ok=True)
        args.manifest.write_text(json.dumps({"base": BASE, "head": git("rev-parse", "HEAD").decode().strip(), "protected_entries": base, "added": sorted(set(head)-set(base))}, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
    print(f"PASS: {len(base)} inherited entries unchanged; {len(set(head)-set(base))} approved additions; guard self-tests passed")

if __name__ == "__main__":
    main()
