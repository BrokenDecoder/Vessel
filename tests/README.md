# Test map

Run commands from the repository root. Use disposable directories for builds, trial logs and regenerated evidence. The [contributor guide](../CONTRIBUTING.md) lists prerequisites. [Verification](../VERIFICATION.md) records the original Windows runs.

| Check | Entry point | Boundary |
| --- | --- | --- |
| Installed files | [connect.test.cjs](connect.test.cjs) | Fake homes and projects, exact removal, shared clients, interrupted writes and conflicts |
| MCP and prompts | [stdio.test.cjs](stdio.test.cjs) | Local protocol responses, all stages and workflows, malformed input and the standalone attachment |
| Instructions | [guidance_test.py](guidance_test.py) | Every command requests its own plan. Roles give inputs, procedure, decision and handoff. |
| Router contract | [pack_test.py](pack_test.py) | Links, role reachability, read-only workflows, negative requests and a known handoff |
| Source packages | [compiler_test.py](compiler_test.py) | Check, lint, test, build and smoke both Blood programs from fresh sources |
| Router requests | [verify.py](verify.py) | 1,000 seeded black-box cases. Running this writes `tests/results.jsonl`. |
| Histories | [audit_matrix.py](audit_matrix.py) | Every valid prefix, terminal status and selected invalid transitions across 24 routes |
| Evidence | [evidence_test.py](evidence_test.py) | Match the Git example with the reference, executable and deliberate faults |
| Handoff schema | [schema_test.py](schema_test.py) | Validate the shipped records and reject four malformed examples. Requires `jsonschema==4.25.1`. |
| Guide | [Browser suite](../guide/README.md) | Rendering and actions under offline conditions |
| Long run | [trial.py](trial.py), [check_trials.py](check_trials.py) and [trial_log_test.py](trial_log_test.py) | Real process attempts for at least one hour, replay checks and malformed log fixtures |
| Package | [release.py](release.py) | Inventory, extraction, router and parser launches, standalone connector, exact restoration and missing-file detection |

## Start small

```sh
node --test --test-concurrency=1 tests/connect.test.cjs tests/stdio.test.cjs
python -B -X utf8 tests/guidance_test.py
python -B -X utf8 tests/release.py --source
```

The first two checks do not require the native Blood programs. The source inventory uses their recorded digests without launching them. For the Windows suite use the [build and verification steps](../CONTRIBUTING.md).

## Read the evidence

[results.jsonl](results.jsonl) records a digest for each request and the workflow and target for each of the 100 valid selections. The guidance tests require the full cross-product and matching log hashes for both compiler runs. [audit-results.json](audit-results.json) reports verdict counts. [pin-022](pin-022/summary.txt) preserves the compatibility run separately. [Trial summaries](trial-results.json) retain timeouts even when the same inputs later pass. Raw trial events stay local. A passing history check describes the structure of a report and cannot verify a model’s claims.
