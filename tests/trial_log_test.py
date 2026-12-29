"""Negative tests on disposable log fixtures. These rows are never counted as trial evidence."""
from datetime import datetime, timezone, timedelta
import json
from pathlib import Path
import tempfile
import unittest

import check_trials


class LogTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        start = datetime(2000, 1, 1, tzinfo=timezone.utc)
        self.folder = self.root / start.strftime("%Y%m%dT%H%M%SZ")
        self.folder.mkdir()
        self.summary = dict(start=self.folder.name, seconds=3600, seed=check_trials.trial.SEED,
                            end=(start + timedelta(seconds=3600)).isoformat(), attempted=32,
                            passed=32, failed=0, sha256=check_trials.CURRENT)
        self.rows = [dict(i=i, elapsed=3599.5*i/31, ms=10.0, error=None) for i in range(32)]

    def save(self):
        (self.folder / "summary.json").write_text(json.dumps(self.summary))
        (self.folder / "events.jsonl").write_text("".join(json.dumps(row)+"\n" for row in self.rows))

    def reject(self, message):
        self.save()
        with self.assertRaisesRegex(ValueError, message):
            check_trials.audit(self.folder)

    def test_completed_fixture(self):
        self.save()
        self.assertEqual(check_trials.audit(self.folder)["cycles"], 1)

    def test_no_summary(self):
        self.save()
        later=self.root / "20000101T010000Z"
        later.mkdir()
        with self.assertRaisesRegex(ValueError, "unfinished"):
            check_trials.completed(self.root)

    def test_wrong_binary(self):
        self.summary["sha256"]="0"*64
        self.reject("executable")

    def test_missing_cycle(self):
        self.rows.pop()
        self.summary.update(attempted=31,passed=31)
        self.reject("incomplete")

    def test_duplicate_number(self):
        self.rows[15]["i"]=14
        self.reject("chronological")

    def test_short(self):
        self.summary["seconds"]=3599.99
        self.reject("short")

    def test_hidden_failure(self):
        self.rows[9]["error"]="fixture failure"
        self.reject("failure count")

    def test_early_log_end(self):
        self.rows[-1]["elapsed"]=3500
        self.reject("final event")

    def test_reordered(self):
        self.rows[7]["elapsed"]=0.01
        self.reject("chronological")


if __name__=="__main__":
    unittest.main(verbosity=2)
