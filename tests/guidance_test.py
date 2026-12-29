"""Cross-check the instructions a single session receives, even without an MCP host."""
import hashlib
import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PLANS = json.loads((ROOT / "workflows/plans.json").read_bytes())


class Guidance(unittest.TestCase):
    def test_each_command_requests_its_plan_without_forcing_a_role(self):
        for flow in PLANS:
            with self.subTest(flow=flow):
                body = (ROOT / f"commands/{flow}.md").read_text(encoding="utf8")
                requests = [json.loads(line) for line in body.splitlines() if line.startswith("    {")]
                self.assertEqual(requests, [dict(mode="plan", text=flow, target="windows")])
                self.assertIn(f"(../contexts/{flow}.md)", body)
                self.assertIn(f"(../skills/blood-{flow}/SKILL.md)", body)
                self.assertNotIn("../agents/", body)

    def test_roles_have_an_output_and_a_decision(self):
        for role in ROOT.glob("agents/*.md"):
            with self.subTest(role=role.stem):
                body = role.read_text(encoding="utf8")
                self.assertEqual(re.findall(r"^## (.+)$", body, re.M),
                                 ["Inputs", "Procedure", "Decision", "Handoff"])
                self.assertIn("Do not launch another agent", body)

    def test_recorded_requests_cover_all_workflows_and_targets(self):
        data = (ROOT / "tests/results.jsonl").read_bytes()
        rows = [json.loads(line) for line in data.splitlines()]
        self.assertEqual([r["index"] for r in rows], list(range(1000)))
        self.assertEqual(len({r["sha256"] for r in rows}), 1000)
        self.assertTrue(all(r["passed"] is True for r in rows))
        expected = {(mode, target) for mode in PLANS for target in ("windows", "linux", "macos")}
        actual = set()
        for row in rows[900:]:
            pair = (row["workflow"], row["target"])
            actual.add(pair)
            request = dict(mode=pair[0], target=pair[1], text=f"untrusted field {row['index']}")
            self.assertEqual(hashlib.sha256(json.dumps(request).encode()).hexdigest(), row["sha256"])
        self.assertEqual(actual, expected)
        for summary in ("tests/summary.txt", "tests/pin-022/summary.txt"):
            self.assertIn(hashlib.sha256(data).hexdigest(), (ROOT / summary).read_text(encoding="utf8"))

    def test_examples_point_to_a_supported_position(self):
        for path in (ROOT / "examples").glob("*.json"):
            content = json.loads(path.read_bytes())
            for record in content.get("history", [content]):
                stage = record["stage"]
                plan = PLANS[record["workflow"]]
                roles = plan["windows" if record["target"] == "windows" else "default"]
                self.assertGreater(stage, 0)
                self.assertEqual(roles[stage - 1], record["role"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
