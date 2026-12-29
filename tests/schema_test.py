"""Optional developer check with jsonschema 4.25.1."""
import json
from pathlib import Path

import jsonschema

base = Path(__file__).resolve().parents[1]
schema = json.loads((base / "schemas/handoff.schema.json").read_bytes())
record = json.loads((base / "examples/handoff.json").read_bytes())
jsonschema.validate(record, schema)
validator = jsonschema.Draft202012Validator(schema)
examples = [record]
for name in ["windows-port", "transcript"]:
    examples.extend(json.loads((base / f"examples/{name}.json").read_bytes())["history"])
for item in examples:
    validator.validate(item)
for changes in [dict(stage=0), dict(role="unknown"), dict(status="passed", evidence=[]),
                dict(action="unexpected")]:
    if validator.is_valid({**record, **changes}):
        raise AssertionError(changes)
print(f"{len(examples)} example records accepted and four invalid records rejected.")
