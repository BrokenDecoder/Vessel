"""Offline contract checks for the Vessel pack."""
import json
import re
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXE = ROOT / "bin/vessel.exe"
PLANS = json.loads((ROOT / "workflows/plans.json").read_bytes())
CASES = json.loads((ROOT / "examples/cases/tasks.json").read_bytes())


def invoke(workflow: str, target: str = "windows") -> list[dict]:
    request = dict(mode="plan", text=workflow, target=target)
    result = subprocess.run([EXE], input=json.dumps(request).encode(), capture_output=True,
                            check=True, timeout=5)
    return json.loads(result.stdout)


class PackTests(unittest.TestCase):
    def test_profiles_have_unique_names_and_descriptions(self) -> None:
        ids = set()
        for path in [*ROOT.glob("skills/*/SKILL.md"), *ROOT.glob("agents/*.md")]:
            header = path.read_text(encoding="utf8").split("---\n", 2)[1]
            expected = path.parent.name if path.name == "SKILL.md" else "vessel-" + path.stem
            self.assertIn(f"name: {expected}\n", header)
            self.assertRegex(header, r"description: .{20,}")
            self.assertNotIn(expected, ids)
            ids.add(expected)
        self.assertEqual(len(ids), 26)

    def test_every_workflow_has_entry_and_all_agents_are_reachable(self) -> None:
        roles = set()
        for name in PLANS:
            for path in (f"commands/{name}.md", f"contexts/{name}.md", f"skills/blood-{name}/SKILL.md"):
                self.assertGreater((ROOT / path).stat().st_size, 30)
            for target in ("windows", "linux", "macos"):
                steps = invoke(name, target)
                self.assertTrue(steps)
                roles.update(step["role"] for step in steps)
        self.assertEqual(roles, {p.stem for p in ROOT.glob("agents/*.md")})

    def test_scenarios_reach_required_specialist(self) -> None:
        self.assertEqual(set(PLANS), {c["workflow"] for c in CASES})
        for c in CASES:
            with self.subTest(brief=c["brief"]):
                self.assertIn(c["role"], [r["role"] for r in invoke(c["workflow"])])

    def test_review_and_evaluation_never_request_edits(self) -> None:
        for workflow in ("review", "evaluate"):
            for os in ("linux", "macos", "windows"):
                self.assertFalse(any(s["changes_source"] for s in invoke(workflow, os)))

    def test_measurement_brackets_implementation(self) -> None:
        names = [s["role"] for s in invoke("optimize")]
        pivot = names.index("implementer")
        for side in (names[:pivot], names[pivot+1:]):
            self.assertEqual(side, ["parity-judge", "performance-analyst"])

    def test_unknown_selection(self) -> None:
        for bad in ("", "PORT", "port ", "../port", "port\n", "A" * 2000, "pоrt", "port\0"):
            self.assertEqual(invoke(bad), [])
            self.assertEqual(invoke("port", bad), [])

    def test_bad_input_fails(self) -> None:
        for raw in (b"{", b"[]", b"\xff", b"{}", b" " * 65537):
            result = subprocess.run([EXE], input=raw, capture_output=True, timeout=5)
            self.assertNotEqual(result.returncode, 0)
            self.assertFalse(result.stdout)

    def test_handoff_matches_stage(self) -> None:
        obj = json.loads((ROOT / "examples/handoff.json").read_bytes())
        step = invoke(obj["workflow"], obj["target"])[obj["stage"] - 1]
        self.assertEqual(obj["role"], step["role"])

    def test_guide_links(self) -> None:
        page = (ROOT / "guide.html").read_text(encoding="utf8")
        links = set(re.findall(r'<a [^>]*href="([^"]+)"', page))
        self.assertTrue({"CONNECT.md", "README.md", "Vessel.md"} <= links)
        for link in links:
            dest = (ROOT / link).resolve(strict=True)
            self.assertTrue(ROOT in dest.parents and dest.is_file(), link)

    def test_local_links(self) -> None:
        for pattern in ("*.md", "agents/*.md", "commands/*.md", "contexts/*.md", "workflows/*.md",
                        "research/*.md", "skills/*/SKILL.md", "rules/*/*.md", "examples/*.md",
                        "examples/*/*.md", "connect/vessel/*.md", "connect/vessel/references/*.md",
                        "connect/README.md", "guide/README.md", "tests/README.md"):
            for path in ROOT.glob(pattern):
                for link in re.findall(r"\]\(([^)]+)\)", path.read_text(encoding="utf8")):
                    if "://" not in link:
                        self.assertTrue((path.parent / link).is_file() and ROOT in (path.parent / link).resolve().parents, f"{path} {link}")


if __name__ == "__main__":
    unittest.main(verbosity=2)
