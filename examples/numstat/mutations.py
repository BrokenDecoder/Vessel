"""Build each intentional defect in a disposable package and require a behavioral mismatch."""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from compare import ROOT, compare, digest

# Each item changes one behavior. Build failures, timeouts and unrelated diagnostics fail this test.
PROBES = [
    ("skip-binary", "totals.binaries += 1", "totals.binaries += 0", b"-\t-\tbin\0"),
    ("paired-twice", "pos += 1\n            skip_path", "pos += 1\n            totals.files += 1\n            skip_path",
     b"0\t0\t\0a\0b\0"),
    ("wrong-deletion", "totals.deleted.checked_add(deleted)", "totals.deleted.checked_add(added)",
     b"1\t9\tk\0"),
    ("leading-zero", "pos - start > 1", "pos - start > 2", b"01\t0\tp\0"),
    ("wrap-total", "totals.added.checked_add(added)?", "totals.added.wrapping_add(added)",
     b"18446744073709551615\t0\ta\0" + b"1\t1\tb\0"),
]


def run(exe: Path, compiler: str):
    source = (ROOT / "main.blood").read_text(encoding="utf8")
    results = []
    for label, old, new, sample in PROBES:
        if source.count(old) != 1:
            raise AssertionError("mutation anchor changed: " + label)
        with TemporaryDirectory(prefix="Vessel mutation 空 ") as tmp:
            cwd = Path(tmp)
            compare(exe, sample, cwd)
            (cwd / "package.blood").write_bytes((ROOT / "package.blood").read_bytes())
            (cwd / "main.blood").write_text(source.replace(old, new), encoding="utf8", newline="\n")
            binary = cwd / "mutant.exe"
            subprocess.run([compiler, "build", "--dev", "numstat.main", "-o", binary.name],
                           capture_output=True, cwd=cwd, timeout=120, check=True)
            actual = subprocess.run([binary], input=sample, capture_output=True, cwd=cwd, check=True, timeout=5)
            if actual.stderr:
                raise AssertionError("mutant did not produce a clean result")
            try:
                compare(binary, sample, cwd)
            except AssertionError:
                results.append(dict(defect=label, input_hex=sample.hex(), wrong_output=json.loads(actual.stdout)))
            else:
                raise AssertionError("undetected defect: " + label)
    return dict(baseline=digest(exe), killed=len(results), results=results)


if __name__ == "__main__":
    binary = Path(sys.argv[1] if len(sys.argv) > 1 else "numstat.exe").resolve(strict=True)
    print(json.dumps(run(binary, sys.argv[2] if len(sys.argv) > 2 else "blood"), indent=2))
