"""Produce ordinary o200k_base prompt measurements using the local Blood BPE program."""
import csv
import hashlib
import io
import json
import statistics
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PLANS = json.loads((ROOT / "workflows/plans.json").read_bytes())
BIN = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT.parent / "windows-bin"
LIMIT = 2200


def contents(paths):
    return b"\n".join((ROOT / path).read_bytes() for path in paths)


def tokens(body: bytes) -> int:
    return int(subprocess.run([BIN / "bpe.exe"], cwd=BIN, input=body, capture_output=True,
                              check=True, timeout=20).stdout)


def measure():
    full = contents(["AGENTS.md", *sorted(p.relative_to(ROOT).as_posix()
                    for folder in ("commands", "contexts", "skills", "rules", "agents")
                    for p in (ROOT / folder).rglob("*.md"))])
    whole = tokens(full)
    rows = []
    for workflow, plan in PLANS.items():
        for target in ("windows", "linux", "macos"):
            request = dict(mode=workflow, target=target, text="")
            paths = json.loads(subprocess.run([ROOT / "bin/vessel.exe"], capture_output=True,
                               input=json.dumps(request).encode(), timeout=5, check=True).stdout)
            roles = plan["windows" if target == "windows" else "default"]
            for stage, role in enumerate(roles, 1):
                selection = ["AGENTS.md", f"commands/{workflow}.md", *paths, f"agents/{role}.md"]
                if len(selection) != len(set(selection)):
                    raise AssertionError("duplicate selection")
                purpose = ""
                if workflow == "optimize" and stage != 3:
                    purpose = (" Record the baseline before editing." if stage < 3
                               else " Compare with the baseline after the change.")
                heading = (f"Vessel {workflow} on {target}, stage {stage} of {len(roles)} "
                           f"({role}).{purpose} Follow this stage only.\n\n")
                page = heading.encode() + contents(selection)
                rows.append([workflow, target, stage, role, len(page), tokens(page),
                             hashlib.sha256(page).hexdigest()])
    counts = [row[5] for row in rows]
    report = dict(stages=len(rows), min=min(counts), mean=round(statistics.mean(counts), 2),
                  max=max(counts), full=whole, reduction_percent=round(100*(1-statistics.mean(counts)/whole), 2),
                  review_limit=LIMIT, over_budget=[row[:6] for row in rows if row[5] > LIMIT],
                  counter=hashlib.sha256((BIN/"bpe.exe").read_bytes()).hexdigest(),
                  vocabulary=hashlib.sha256((BIN/"o200k_base.tiktoken").read_bytes()).hexdigest())
    print(json.dumps(report, indent=2))
    if report["over_budget"] or report["stages"] != 97:
        raise ValueError("review stage selection and context size before refreshing")
    csv_text = io.StringIO()
    writer = csv.writer(csv_text, lineterminator="\n")
    writer.writerow(["workflow", "target", "stage", "role", "bytes", "o200k_base", "sha256"])
    writer.writerows(rows)
    (ROOT / "research/stages.csv").write_bytes(csv_text.getvalue().encode("ascii"))
    (ROOT / "research/budget.json").write_bytes((json.dumps(report, indent=2)+"\n").encode("utf8"))


if __name__ == "__main__":
    measure()
