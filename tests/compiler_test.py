"""Recheck and build just the Blood sources using one or more specified compilers."""
from pathlib import Path
from shutil import copyfile
import json
import os
import subprocess
import sys
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]


def check(compiler, folder, package, count):
    with TemporaryDirectory(prefix="Vessel test 空 ") as name:
        scratch = Path(name)
        for src in folder.glob("*.blood"):
            if src.is_file():
                copyfile(src, scratch / src.name)
        print("package", package)
        for args in [["check", "."], ["lint", "."], ["test", "."],
                     ["build", "--dev", package + ".main", "-o", package + ".exe"]]:
            p = subprocess.run([compiler, *args], cwd=scratch, env=dict(os.environ,BLOOD_NO_VERDICT_CACHE="1"),
                               stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=180)
            output=p.stdout.decode().strip()
            print(output)
            p.check_returncode()
            if args[0]=="test" and f"executed={count} passed={count} failed=0 skipped=0 refused=0" not in output:
                raise ValueError("unexpected test execution counts")
        if package=="vessel":
            request=b'{"mode":"plan","target":"windows","text":"port"}'
            roles=["spec-miner","architect","porter","windows-porter","parity-judge","reviewer"]
            expected=[dict(role=r,file=f"agents/{r}.md",changes_source=r in ("porter","windows-porter"))
                      for r in roles]
        else:
            request=b"7\t2\tsource\0-\t-\timg\0"
            expected=dict(files=2,added=7,deleted=2,binaries=1)
        result=subprocess.run([scratch/(package+".exe")],input=request,cwd=scratch,
                              capture_output=True,check=True,timeout=5)
        if result.stderr or json.loads(result.stdout)!=expected:
            raise ValueError("fresh smoke test failed")
        print("fresh executable smoke passed",flush=True)


if __name__=="__main__":
    print("BLOOD_NO_VERDICT_CACHE=1")
    for binary in sys.argv[1:] or ["blood"]:
        print(subprocess.check_output([binary,"--version"],timeout=15).decode().strip())
        check(binary,ROOT,"vessel",9)
        check(binary,ROOT/"examples/numstat","numstat",4)
