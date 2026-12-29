"""Verify the packaged Windows case and its receipts independently of Vessel's advisory audit."""
import hashlib
import json
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXAMPLE = ROOT / "examples" / "numstat"
PORT = json.loads((ROOT / "examples/windows-port.json").read_bytes())


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load_pair(pin):
    comparison = json.loads((EXAMPLE / f"comparison-{pin}.json").read_bytes())
    mutations = json.loads((EXAMPLE / f"mutations-{pin}.json").read_bytes())
    return comparison, mutations


def verdict(example):
    request = dict(mode="audit", text=json.dumps(example), target="windows")
    result = subprocess.run([ROOT / "bin/vessel.exe"], input=json.dumps(request).encode(),
                            capture_output=True, check=True, timeout=5)
    if result.stderr:
        raise ValueError("unexpected diagnostics")
    return json.loads(result.stdout)


def verify_receipts(comparison, mutations):
    if comparison["executable"] != mutations["baseline"]:
        raise ValueError("wrong baseline")
    if comparison["compiler_input"] != digest(EXAMPLE / "main.blood"):
        raise ValueError("source changed")
    if comparison["reference"] != digest(EXAMPLE / "reference.py"):
        raise ValueError("oracle changed")
    if (comparison["accepted"], comparison["rejected"]) != (605, 395):
        raise ValueError("corpus incomplete")
    if len(comparison["git_cases"]) != 8 or len({r["label"] for r in comparison["git_cases"]}) != 8:
        raise ValueError("missing Git fixture")
    expected = {"skip-binary", "paired-twice", "wrong-deletion", "leading-zero", "wrap-total"}
    if (mutations["killed"] != 5 or len(mutations["results"]) != 5 or
            {r["defect"] for r in mutations["results"]} != expected):
        raise ValueError("missing mutation result")


class Evidence(unittest.TestCase):
    def test_port_record_and_the_declared_evidence_files(self):
        self.assertEqual(verdict(PORT), "complete")
        for handoff in PORT["history"]:
            for label in handoff["evidence"]:
                # Resolve only this fixed, shipped example. Never open model-supplied labels.
                path = (ROOT / label).resolve(strict=True)
                self.assertEqual(path.parent, EXAMPLE)
                self.assertTrue(path.is_file() and path.stat().st_size > 0)
        blocked = json.loads((ROOT / "examples/transcript.json").read_bytes())
        self.assertEqual(verdict(blocked), "blocked")

    def test_receipts_use_the_same_oracle_and_inputs(self):
        new, faults = load_pair("025")
        old, old_faults = load_pair("022")
        for pair in [(new, faults), (old, old_faults)]:
            verify_receipts(*pair)
        for field in ("reference", "compiler_input", "git_cases", "corpus", "seed"):
            self.assertEqual(new[field], old[field])
        self.assertEqual(new["executable"], digest(EXAMPLE / "bin/numstat.exe"))
        self.assertNotEqual(new["executable"], old["executable"])
        self.assertEqual(faults["results"], old_faults["results"])

    def test_reject_cross_build_and_incomplete_receipts(self):
        new, faults = load_pair("025")
        _, old_faults = load_pair("022")
        for altered, mutations in [
            (new, old_faults), (new | {"compiler_input": "changed"}, faults),
            (new | {"reference": "changed"}, faults), (new | {"accepted": 604}, faults),
            (new | {"git_cases": new["git_cases"][:-1]}, faults),
            (new, faults | {"results": faults["results"][:-1]})]:
            with self.assertRaises(ValueError):
                verify_receipts(altered, mutations)

    def test_fault_examples_are_discriminating_on_the_packaged_binary(self):
        _, faults = load_pair("025")
        for case in faults["results"]:
            proc = subprocess.run([EXAMPLE / "bin/numstat.exe"], input=bytes.fromhex(case["input_hex"]),
                                  capture_output=True, timeout=5)
            if case["defect"] in {"leading-zero", "wrap-total"}:
                self.assertEqual(proc.returncode, 2)
                self.assertEqual(proc.stderr, b"numstat: invalid record or line count\n")
                self.assertEqual(proc.stdout, b"")
            else:
                self.assertEqual(proc.returncode, 0)
                self.assertEqual(proc.stderr, b"")
                self.assertNotEqual(json.loads(proc.stdout), case["wrong_output"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
