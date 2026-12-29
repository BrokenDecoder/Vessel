"""One-hour black-box trial. No provider, network or project writes."""
import json
import random
import subprocess
import time
from datetime import datetime, timezone
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
EXE = ROOT / "bin/vessel.exe"
PLANS = json.loads((ROOT / "workflows/plans.json").read_bytes())
TARGETS = ("windows", "linux", "macos")
WRITE = {"implementer", "porter", "docs-editor", "windows-porter"}
SEED = 20261229
RNG = random.Random(SEED)


def case(i: int) -> tuple[dict, object]:
    mode = i % 32
    os = TARGETS[mode % 3]
    if mode < 24:
        flow = list(PLANS)[mode // 3]
        roles = PLANS[flow]["windows" if os == "windows" else "default"]
        expected = [dict(role=r, file=f"agents/{r}.md", changes_source=r in WRITE) for r in roles]
        for r in expected:
            path = (ROOT / r["file"]).resolve(strict=True)
            if ROOT not in path.parents or "name: vessel-" + r["role"] + "\n" not in path.read_text(encoding="utf8"):
                raise RuntimeError(r)
        return dict(mode="plan", target=os, text=flow), expected
    if mode < 27:
        return dict(mode="plan", target=os, text="../" + str(i)), []
    if mode == 27:
        return dict(mode="plan", target="windows/" + str(i), text="port"), []
    text = "".join(RNG.choices("abc界🙂é\u0301\t\r\n\\\"", k=RNG.randrange(1, 4096)))
    text += ("\n", "\r\n", "\r", "")[mode-28]
    return dict(mode="record", target=os, text=text), text.removesuffix("\r\n") if text.endswith("\r\n") else text.removesuffix("\n")


def run() -> None:
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    out = ROOT / "tests/trials" / stamp
    out.mkdir(parents=True)
    digest = sha256(EXE.read_bytes()).hexdigest()
    start = time.monotonic()
    i = bad = 0
    with TemporaryDirectory(prefix="Vessel trial 空 ") as cwd, (out / "events.jsonl").open("w", encoding="utf8", buffering=1) as log:
        while time.monotonic() - start < 3600 or i % 32:
            before = time.monotonic()
            try:
                req, expected = case(i)
                payload = json.dumps(req, ensure_ascii=False).encode()
                p = subprocess.run([EXE], input=payload, capture_output=True, timeout=5, cwd=cwd)
                if p.returncode or p.stderr or json.loads(p.stdout) != expected:
                    raise ValueError((req, p.returncode, p.stdout[:300], p.stderr[:300]))
                error = None
            except Exception as exc:
                error = str(exc)[:500]
                bad += 1
            log.write(json.dumps(dict(i=i, elapsed=round(time.monotonic()-start, 3), ms=round((time.monotonic()-before)*1000, 2), error=error))+"\n")
            i += 1
            if i % 32 == 0 and sha256(EXE.read_bytes()).hexdigest() != digest:
                raise RuntimeError("Executable changed during trial")
            if bad > 25:
                raise RuntimeError("Failure threshold exceeded")
            time.sleep(max(0, 0.5 - (time.monotonic() - before)))
    summary = dict(start=stamp, end=datetime.now(timezone.utc).isoformat(), seconds=time.monotonic()-start,
                   attempted=i, failed=bad, passed=i-bad, seed=SEED, sha256=digest)
    (out / "summary.json").write_text(json.dumps(summary, indent=2), encoding="utf8")
    print(summary, flush=True)
    if bad:
        raise SystemExit(1)


if __name__ == "__main__":
    run()
