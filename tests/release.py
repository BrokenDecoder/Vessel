"""Check local release bytes, exercise a clean copy and optionally produce a verified ZIP."""
import argparse
import hashlib
import json
import os
import re
import subprocess
import shutil
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = "manifests/files.json"


def digest(data):
    return hashlib.sha256(data).hexdigest().upper()


def contents(root):
    records = {}
    for path in root.rglob("*"):
        rel = path.relative_to(root)
        if (set(rel.parts) & {"__pycache__", ".blood", ".git", ".cache", ".venv", "node_modules"}
                or rel.parts[0] in {".github", ".gitignore", ".gitattributes"}
                or rel.parts[:2] == ("tests", "trials")
                or path.suffix.lower() in {".pdb", ".pyc"} or rel.as_posix() == MANIFEST):
            continue
        if path.is_symlink() or path.resolve(strict=True) != path:
            raise ValueError(f"linked artifact {rel}")
        if path.is_file():
            name = rel.as_posix()
            if not re.fullmatch(r"[\w./-]+", name):
                raise ValueError(f"unexpected name {name}")
            records[name] = digest(path.read_bytes())
    return records


def check(root, source=False):
    listed = json.loads((root / MANIFEST).read_bytes())
    actual = contents(root)
    expected = {record["path"]:record["sha256"] for record in listed}
    # Git checkouts omit only the large Node launcher. If present, always verify it.
    if source and "Vessel-Connect.exe" not in actual:
        if "Vessel-Connect.exe" not in expected:
            raise ValueError("missing launcher digest")
        actual["Vessel-Connect.exe"] = expected["Vessel-Connect.exe"]
    changes = sorted(key for key in set(actual) | set(expected) if actual.get(key)!=expected.get(key))
    if len(listed)!=len(expected) or len(set(key.lower() for key in expected))!=len(listed) or changes:
        raise ValueError(f"review manifest entries and changed artifacts {changes[:12]}")
    return sorted([*expected, MANIFEST])


def exercise(root, scratch):
    env = dict(SystemRoot=os.environ["SystemRoot"], USERPROFILE=str(scratch), HOME=str(scratch),
               APPDATA=str(scratch), LOCALAPPDATA=str(scratch), TEMP=str(scratch), TMP=str(scratch),
               PATH=str(Path(os.environ["SystemRoot"])/"System32"))
    router=root/"bin/vessel.exe"

    def run(exe, request):
        proc = subprocess.run([exe], cwd=scratch, input=request, env=env, capture_output=True, timeout=5)
        if proc.returncode or proc.stderr:
            raise AssertionError((proc.returncode,proc.stderr[:120]))
        return json.loads(proc.stdout)

    plan = run(router, b'{"mode":"plan","target":"windows","text":"port"}')
    if [r["role"] for r in plan] != ["spec-miner","architect","porter","windows-porter","parity-judge","reviewer"]:
        raise ValueError("port plan drift")
    for example, expected in [("windows-port","complete"), ("transcript","blocked")]:
        history = (root/f"examples/{example}.json").read_text(encoding="utf8")
        data = json.dumps(dict(mode="audit",target="windows",text=history)).encode()
        if run(router,data)!=expected:
            raise ValueError("workflow audit failed")
    actual = run(root/"examples/numstat/bin/numstat.exe",b"0\t0\t\0old\0new\0"+b"7\t2\tsource\0-\t-\timage\0")
    if actual!=dict(files=3,binaries=1,added=7,deleted=2):
        raise ValueError("Git example failed")


    # Run just the launcher in an empty consumer directory, with no Node or Blood on PATH.
    launcher = scratch/"Vessel-Connect.exe"
    shutil.copyfile(root/"Vessel-Connect.exe", launcher)
    home = scratch/"Private profile"
    home.mkdir()
    def command(*args):
        result = subprocess.run([launcher, *args], env=env, cwd=scratch, capture_output=True, timeout=15)
        if result.returncode or result.stderr:
            raise AssertionError((args, result.returncode, result.stderr[:200]))
        return result.stdout
    opts = ["--home", str(home), "--agents", "all", "--json"]
    before = b"\xef\xbb\xbf# Existing configuration\r\nKeep this line"
    existing = home/".codex"/"AGENTS.md"
    existing.parent.mkdir()
    existing.write_bytes(before)
    def profile():
        return {p.relative_to(home):p.read_bytes() for p in home.rglob("*") if p.is_file()}
    original = profile()
    if not all(row["state"] == "pending" for row in json.loads(command("connect", *opts, "--dry-run"))) or profile() != original:
        raise ValueError("connector preview changed the profile")
    connected = json.loads(command("connect", *opts))
    if (len(connected) != 6 or not all(r["state"] == "connected" for r in connected)
            or not existing.read_bytes().startswith(before)):
        raise ValueError("connector install failed")
    installed = profile()
    if any(row["changes"] for row in json.loads(command("connect", *opts))) or profile() != installed:
        raise ValueError("repeat connect modified the profile")
    if not all(row["state"] == "ready" for row in json.loads(command("status", *opts))):
        raise ValueError("connector status failed")
    if command("prompt") != (root/"Vessel.md").read_bytes():
        raise ValueError("standalone prompt differs")
    if command("--node-license") != (root/"notices/NODE-LICENSE").read_bytes():
        raise ValueError("runtime license differs")
    command("disconnect", *opts)
    if profile() != original:
        raise ValueError("disconnect did not restore original profile bytes")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--refresh", action="store_true",help="Recompute files.json after reviewing source changes")
    parser.add_argument("--zip", type=Path, help="New archive outside the source tree")
    parser.add_argument("--source", action="store_true", help="Verify a Git checkout without launching binaries")
    args=parser.parse_args()
    if args.source:
        if args.refresh or args.zip:
            parser.error("--source cannot accompany --refresh or --zip")
        check(ROOT, source=True)
        print("Source inventory matches. The Windows launcher is optional in this check.")
        return
    if args.refresh:
        records=contents(ROOT)
        if not {"bin/vessel.exe","guide.html","research/stages.csv","examples/numstat/bin/numstat.exe",
                "Vessel-Connect.exe","Vessel.md","vessel-connect.cjs","CONNECT.md","LICENSE","NOTICE.md",
                "notices/NODE-LICENSE","notices/LICENSE","notices/THIRD-PARTY-NOTICES.md",
                "notices/UNICODE-LICENSE.txt","guide/build.mjs","connect/build.mjs"} <= records.keys():
            raise ValueError("incomplete package")
        entries=[dict(path=path,sha256=records[path]) for path in sorted(records)]
        (ROOT/MANIFEST).write_bytes((json.dumps(entries,indent=2)+"\n").encode("utf8"))
    paths=check(ROOT)
    with TemporaryDirectory(prefix="Vessel release 空 ") as temp:
        base=Path(temp).resolve()
        archive=base/"Vessel.zip"
        with ZipFile(archive,"x",compression=ZIP_DEFLATED) as zipout:
            for name in paths:
                info=ZipInfo("Vessel/"+name,date_time=(2026,12,29,0,0,0))
                info.create_system=0
                info.external_attr=32
                zipout.writestr(info,(ROOT/name).read_bytes(),compress_type=ZIP_DEFLATED)
        with ZipFile(archive) as packaged:
            if packaged.testzip() or packaged.namelist()!=["Vessel/"+name for name in paths]:
                raise ValueError("unexpected archive")
            packaged.extractall(base)
        clean=base/"Vessel"
        scratch=base/"consumer 外"
        scratch.mkdir()
        check(clean)
        exercise(clean,scratch)
        check(clean)
        # A controlled omission in a disposable copy must fail the manifest check.
        omitted=clean/"agents/architect.md"
        omitted.unlink()
        try:
            check(clean)
        except ValueError as exc:
            if "agents/architect.md" not in str(exc):
                raise
        else:
            raise ValueError("missing companion went undetected")
        data=archive.read_bytes()
        if args.zip:
            destination=args.zip.resolve()
            if ROOT in destination.parents or destination.suffix.lower()!=".zip":
                raise ValueError("choose a new .zip outside the pack")
            with destination.open("xb") as result:
                result.write(data)
            if destination.read_bytes()!=data:
                raise ValueError("archive copy differs")
        print(json.dumps(dict(checked_files=len(paths)-1,blood_launches=4,connector_launches=7,
                              profile_restored=True,missing_companion_detected=True,
                              manifest=digest((ROOT/MANIFEST).read_bytes()),zip_sha256=digest(data),
                              zip_bytes=len(data)),indent=2))


if __name__=="__main__":
    main()
