"""Replay every prefix and one change per field against the frozen role lists."""
import hashlib
import json
import subprocess
from collections import Counter
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
EXE = ROOT / "bin/vessel.exe"
PLANS = json.loads((ROOT / "workflows/plans.json").read_bytes())


def histories(roles, workflow, target):
    history = []
    for index, role in enumerate(roles):
        stage = index + 1
        record = dict(workflow=workflow, target=target, stage=stage, role=role, status="passed",
                      evidence=[f"fixture-{stage}"], finding="Contract verified", next="Continue")
        yield history + [record], "complete" if stage == len(roles) else "incomplete"
        for patch in [dict(stage=stage + 1), dict(role="wrong"), dict(role=roles[stage % len(roles)]),
                      dict(workflow="unknown"), dict(target="unknown"), dict(status="skipped"),
                      dict(evidence=[]), dict(evidence=[" "]), dict(finding=" "), dict(next=" "),
                      dict(status="failed"), dict(status="blocked")]:
            altered = record | patch
            status = altered["status"]
            stop = status in ("failed", "blocked")
            yield history + [altered], status if stop else "invalid"
            if stop and stage < len(roles):
                later = record | dict(stage=stage + 1, role=roles[stage])
                yield history + [altered, later], "invalid"
        history.append(record)
    yield history + [history[-1]], "invalid"


def main():
    digest = hashlib.sha256(EXE.read_bytes()).hexdigest()
    counts = Counter()
    routes = 0
    with TemporaryDirectory(prefix="Vessel matrix 空 ") as cwd:
        for workflow, plan in PLANS.items():
            for target in ("windows", "linux", "macos"):
                roles = plan["windows" if target == "windows" else "default"]
                routes += 1
                for history, expected in histories(roles, workflow, target):
                    transcript = dict(workflow=workflow, history=history)
                    request = dict(mode="audit", target=target, text=json.dumps(transcript))
                    payload = json.dumps(request).encode()
                    proc = subprocess.run([EXE], cwd=cwd, input=payload, capture_output=True, timeout=5)
                    if proc.returncode or proc.stderr or json.loads(proc.stdout) != expected:
                        raise AssertionError((request, expected, proc.returncode, proc.stdout[:80], proc.stderr[:80]))
                    counts[expected] += 1
    expected_counts = dict(complete=24, incomplete=73, failed=97, blocked=97, invalid=1140)
    if counts != expected_counts or digest != hashlib.sha256(EXE.read_bytes()).hexdigest():
        raise AssertionError((counts, "coverage or executable changed"))
    print(json.dumps(dict(sha256=digest, routes=routes, passed=sum(counts.values()),
                          expected_verdicts=counts), indent=2))


if __name__ == "__main__":
    main()
