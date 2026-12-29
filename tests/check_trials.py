"""Check completed trial logs, including failed runs, without replaying side effects."""
from datetime import datetime, timezone
from pathlib import Path
import hashlib
import json
import math
import sys

import trial

ROOT = Path(__file__).resolve().parents[1]
TRIALS = Path(sys.argv[1]) if len(sys.argv)>1 else ROOT / "tests/trials"
REPLAYS = {x["start"]: x for x in json.loads((ROOT / "tests/replay.json").read_bytes())}
CURRENT = hashlib.sha256((ROOT / "bin/vessel.exe").read_bytes()).hexdigest()


def require(condition, message):
    if not condition:
        raise ValueError(message)


def audit(folder):
    stamp = folder.name
    summary = json.loads((folder / "summary.json").read_bytes())
    events = (folder / "events.jsonl").read_bytes()
    rows = [json.loads(line) for line in events.splitlines()]
    require(summary["start"] == stamp and summary["seed"] == trial.SEED, "identity mismatch")
    started = datetime.strptime(stamp,"%Y%m%dT%H%M%SZ").replace(tzinfo=timezone.utc)
    ended = datetime.fromisoformat(summary["end"])
    elapsed = summary["seconds"]
    require(elapsed >= 3600 and (ended - started).total_seconds() >= 3600, "short run")
    require(len(rows) == summary["attempted"] > 0 and len(rows)%32 == 0, "incomplete cycles")
    require(all(row["i"] == i and 0 <= row["ms"] and math.isfinite(row["ms"])
                and 0 <= row["elapsed"] <= elapsed + 0.001
                and (not i or row["elapsed"] >= rows[i-1]["elapsed"])
                for i, row in enumerate(rows)), "missing or nonchronological event")
    require(0 <= elapsed - rows[-1]["elapsed"] <= 5, "missing final event or clock gap")
    failures = [row for row in rows if row["error"] is not None]
    require(len(failures)==summary["failed"] and summary["passed"]+len(failures)==len(rows),
            "wrong pass or failure count")
    replay_count = 0
    if stamp in REPLAYS:
        record = REPLAYS[stamp]
        require(record["sha256"] == summary["sha256"], "wrong replay executable")
        require(len(failures)==len(record["failures"]), "missing replay receipt")
        for row, rec in zip(failures,record["failures"]):
            require("timed out after 5 seconds" in row["error"], "unexpected failure class")
            require(row["i"]==rec["i"] and row["ms"]==rec["original_ms"], "wrong event")
            require(row["i"] % 32 < 28, "expected a deterministic plan input")
            request, _ = trial.case(row["i"])
            digest = hashlib.sha256(json.dumps(request, ensure_ascii=False).encode()).hexdigest()
            require(rec["input_sha256"] == digest and rec["replay_passed"]==25, "replay mismatch")
            replay_count += rec["replay_passed"]
    else:
        require(summary["sha256"] == CURRENT, "unexpected executable for current trial")
    times = sorted(row["ms"] for row in rows)
    return dict(start=stamp, seconds=round(elapsed,3), cycles=len(rows)//32,
                passed=summary["passed"], failed=len(failures), replays_passed=replay_count,
                timeouts=sum("timed out" in row["error"] for row in failures),
                p50_ms=times[math.ceil(0.50*len(times))-1], p95_ms=times[math.ceil(0.95*len(times))-1],
                p99_ms=times[math.ceil(0.99*len(times))-1], sha256=summary["sha256"],
                event_log_sha256=hashlib.sha256(events).hexdigest())


def completed(root):
    folders = sorted(path for path in root.glob("????????T??????Z") if path.is_dir())
    for folder in folders:
        require((folder / "summary.json").is_file(), f"unfinished trial {folder.name}")
    return [audit(folder) for folder in folders]


if __name__ == "__main__":
    results = completed(TRIALS)
    require(results, "no completed trial")
    print(json.dumps(results, indent=2))
    if results[-1]["failed"] or results[-1]["sha256"] != CURRENT:
        raise SystemExit(1)
