"""Compare a compiled Blood filter with a byte-splitting reference and real Git."""
from __future__ import annotations

import hashlib
import json
import os
import random
import re
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from reference import LIMIT, MAX, reference

ROOT = Path(__file__).resolve().parent
SEED = 73119
REFERENCE = "6a5721d585ca8984b85269ce7e651b9ace09bbf8a9a3e99b4999cab5d3522b56"


def digest(file: Path) -> str:
    return hashlib.sha256(file.read_bytes()).hexdigest()


def git_cases(root: Path):
    """Compare trees in a new repository without a commit, user config or hooks."""
    git_env = {k: v for k, v in os.environ.items() if not k.upper().startswith("GIT_")}
    git_env.update(GIT_CONFIG_NOSYSTEM="1", GIT_CONFIG_GLOBAL=os.devnull,
                   GIT_ATTR_NOSYSTEM="1", LC_ALL="C", LANG="C", GIT_TERMINAL_PROMPT="0")

    def git(*args: str) -> bytes:
        return subprocess.run(["git", "-c", "core.autocrlf=false", *args], cwd=root, env=git_env,
                              capture_output=True, check=True, timeout=15).stdout

    def tree() -> str:
        git("add", "-A")
        return git("write-tree").decode("ascii").strip()

    git("init", "--quiet", "--template=")
    first = root / "name with space.txt"
    first.write_bytes(b"alpha\nbeta\n")
    (root / "old.bin").write_bytes(b"\0a\xff")
    (root / "keep").write_bytes(b"prefix\n" * 50)
    before = tree()
    first.rename(root / "café 空.txt")
    (root / "old.bin").write_bytes(b"b\0\xff")
    (root / "keep copy").write_bytes((root / "keep").read_bytes())
    (root / "new.txt").write_bytes(b"hello\nvessel\n")
    middle = tree()
    (root / "keep").write_bytes(b"one\ntwo\n")
    (root / "new.txt").unlink()
    (root / "café 空.txt").write_bytes(b"alpha\nomega")
    (root / "old.bin").rename(root / "moved.bin")
    after = tree()
    for label, base, tip in [("same", before, before), ("rename-copy", before, middle),
                              ("edit-delete", middle, after), ("combined", before, after)]:
        for detect in (True, False):
            flags = ("-M", "-C", "--find-copies-harder") if detect else ("--no-renames",)
            common = ("diff", "--no-ext-diff", "--no-textconv", *flags, base, tip, "--")
            data = git(common[0], "--numstat", "-z", *common[1:])
            short = git(common[0], "--shortstat", *common[1:]).decode("ascii").strip()
            summary = reference(data)
            for field, name in [("files", "file"), ("added", "insertion"), ("deleted", "deletion")]:
                match = re.search(r"(\d+) " + name + r"s?\b", short)
                value = int(match[1]) if match else 0
                if value != summary[field]:
                    raise AssertionError((field, summary, short))
            if label == "rename-copy" and detect and (data.count(b"\t\0") != 2 or summary["binaries"] != 1):
                raise AssertionError("missing copy, rename or binary fixture")
            yield label + ("-detect" if detect else "-plain"), data, short


def boundaries():
    high = str(MAX).encode("ascii")
    beyond = str(MAX + 1).encode("ascii")
    yield from (b"", b"7\t1\tp\0", b"-\t-\tbin\0", b"1\t0\t\0before\0after\0",
                b"0\t0\t\t\n\xff\x01\0", "1\t1\t🙂\0".encode(), b"0\t0\tx\0-\t-\t\0a\0b\0",
                high + b"\t0\tx\0", b"1\t" + high + b"\ty\0", beyond + b"\t1\tx\0",
                b"9\t" + beyond + b"\tx\0", high + b"\t2\tp\0" + b"1\t3\tq\0",
                b"2\t" + high + b"\tp\0" + b"0\t1\tq\0",
                b"\0", b"0", b"0\t", b"-\t5\tx\0", b"3\t-\tx\0", b"8\t\tq\0",
                b"1\t1\t\0only\0", b"1\t0\tp\0junk", b"1\t0\tp\0\0", b"1\t2\tp",
                b"0\t1\t\0\0b\0", b"00\t1\tq\0", b"+1\t0\tp\0", b" \t2\t\0",
                b"0\t0\t" + b"a" * (LIMIT - 5) + b"\0",
                b"0\t0\t" + b"a" * (LIMIT - 4) + b"\0")


def corpus():
    rng = random.Random(SEED)
    seen = set()
    for data in boundaries():
        seen.add(data)
        yield data
    while len(seen) < 1000:
        payload = bytearray()
        for _ in range(rng.randrange(1, 8)):
            if rng.randrange(5) == 0:
                payload.extend(b"-\t-\t")
            else:
                payload.extend(f"{rng.randrange(10**7)}\t{rng.randrange(10**7)}\t".encode())
            paired = rng.randrange(4) == 0
            if paired:
                payload.append(0)
            for _ in range(1 + int(paired)):
                payload.extend(rng.randbytes(rng.randrange(1, 70)).replace(b"\0", b"_"))
                payload.append(0)
        if len(seen) % 3 == 0:
            payload = payload[:-1]
        elif len(seen) % 5 == 0:
            payload[rng.randrange(len(payload))] = rng.choice([0, 9, 255])
        data = bytes(payload)
        if data not in seen:
            seen.add(data)
            yield data


def compare(exe: Path, data: bytes, cwd: Path) -> bool:
    try:
        expected = reference(data)
    except ValueError:
        expected = None
    run = subprocess.run([exe], cwd=cwd, input=data, capture_output=True, timeout=5)
    if expected is None:
        code, message = (3, b"numstat: I/O error or input exceeds 1048576 bytes\n") if len(data) > LIMIT else (
            2, b"numstat: invalid record or line count\n")
        ok = run.returncode == code and not run.stdout and run.stderr == message
    else:
        ok = run.returncode == 0 and not run.stderr
        if ok:
            actual = json.loads(run.stdout)
            ok = actual == expected and all(type(v) is int for v in actual.values())
    if not ok:
        raise AssertionError((hashlib.sha256(data).hexdigest(), data[:80], expected,
                              run.returncode, run.stdout[:200], run.stderr[:200]))
    return expected is not None


def run(exe: Path) -> dict:
    if digest(ROOT / "reference.py") != REFERENCE:
        raise ValueError("reference changed, review the independent oracle first")
    record = dict(compiler_input=digest(ROOT / "main.blood"), executable=digest(exe),
                  reference=REFERENCE, seed=SEED, git=subprocess.check_output(
                      ["git", "--version"], timeout=5).decode().strip(), git_cases=[])
    hasher = hashlib.sha256()
    accepted = rejected = 0
    with TemporaryDirectory(prefix="Vessel Git 空 ") as directory:
        cwd = Path(directory)
        for label, data, short in git_cases(cwd):
            compare(exe, data, cwd)
            record["git_cases"].append(dict(label=label, shortstat=short, totals=reference(data)))
        for data in corpus():
            hasher.update(len(data).to_bytes(4, "big"))
            hasher.update(data)
            if compare(exe, data, cwd):
                accepted += 1
            else:
                rejected += 1
    record.update(corpus=hasher.hexdigest(), accepted=accepted, rejected=rejected)
    if accepted + rejected != 1000 or len(record["git_cases"]) != 8 or digest(exe) != record["executable"]:
        raise AssertionError("incomplete comparison or executable changed")
    return record


if __name__ == "__main__":
    binary = Path(sys.argv[1] if len(sys.argv) > 1 else "numstat.exe").resolve(strict=True)
    print(json.dumps(run(binary), ensure_ascii=False, indent=2))
