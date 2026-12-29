"""Independent black-box checks. Run from any directory with Python 3.10+."""
import hashlib
import json
import random
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXE = ROOT / "bin/vessel.exe"
rng = random.Random(20261228)
seen = set()
modes = ("port", "write", "review", "repair", "native", "optimize", "release", "evaluate")
targets = ("windows", "linux", "macos")
routes = {(mode, target) for mode in modes for target in targets}
coverage = {name: set() for name in ("bad mode", "bad target", "valid")}


def fixture(i: int) -> tuple[dict, object]:
    if i < 700:
        alphabet = "abc\r\n\t界é🙂\u0301\\\" "
        text = "".join(rng.choices(alphabet, k=i)) + ("", "\n", "\r\n", "\r", "\n\n")[i % 5]
        expected = text.removesuffix("\r\n") if text.endswith("\r\n") else text.removesuffix("\n")
        return dict(mode="record", target="windows", text=text), expected
    mode = modes[i % len(modes)]
    os = targets[(i // len(modes)) % len(targets)]
    group = "bad mode" if i < 800 else "bad target" if i < 900 else "valid"
    coverage[group].add((mode, os))
    if i < 800:
        mode = "../" + mode + str(i)
    elif i < 900:
        os += "/invalid" + str(i)
    paths = []
    if i >= 900:
        paths = [f"contexts/{mode}.md", f"skills/blood-{mode}/SKILL.md",
                 "rules/blood/contracts.md", "rules/blood/verification.md"]
        if mode in ("port", "native", "optimize"):
            paths.append("rules/blood/parity.md")
        if os == "windows":
            paths.append("skills/blood-windows/SKILL.md")
        for path in paths:
            file = (ROOT / path).resolve(strict=True)
            if ROOT not in file.parents or not file.read_text(encoding="utf8").strip():
                raise ValueError(path)
    return dict(mode=mode, target=os, text=f"untrusted field {i}"), paths


with (ROOT / "tests/results.jsonl").open("w", encoding="utf8") as log:
    for index in range(1000):
        request, expected = fixture(index)
        data = json.dumps(request, ensure_ascii=False).encode()
        digest = hashlib.sha256(data).hexdigest()
        if digest in seen:
            raise ValueError(index)
        seen.add(digest)
        p = subprocess.run([EXE], input=data, capture_output=True, timeout=5)
        if p.returncode or p.stderr or json.loads(p.stdout) != expected:
            raise RuntimeError(index, request, expected, p.stdout[:200], p.stderr[:200])
        row = dict(index=index, sha256=digest, passed=True)
        if index >= 900:
            row.update(workflow=request["mode"], target=request["target"])
        log.write(json.dumps(row) + "\n")
for group, actual in coverage.items():
    if actual != routes:
        raise AssertionError((group, sorted(routes - actual)))
print(len(seen), "distinct requests passed", hashlib.sha256(EXE.read_bytes()).hexdigest())
print(len(routes), "workflow and target pairs covered in each selection group")
print("Request log SHA-256", hashlib.sha256((ROOT / "tests/results.jsonl").read_bytes()).hexdigest())
