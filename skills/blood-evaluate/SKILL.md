---
name: blood-evaluate
description: Evaluate an agent workflow. Use when the available evidence includes the following inputs. Frozen tasks, independent expected results, allowed operations and evaluation scope.
---
## Evidence

Frozen tasks, independent expected results, allowed operations and evaluation scope. Record who owns the result and which values are observations.

## Work

Record workflow selection, missing evidence, denied operations and timing separately. Include a control case. For model evaluation record provider and model version without capturing private prompts.

For an offline test, replay examples/transcript.json and examples/windows-port.json. Expect blocked and complete respectively. Delete a middle stage from a copy of the second history and expect invalid. Then keep every stage but replace an evidence label with a nonexistent file. The audit can still return complete. The independent evidence check must fail. Record this distinction in the evaluation.

## Accept

Each supported claim has direct evidence. Distinguish routing pass rate from model success.

## Stop or narrow the claim

There is no independent reference, or a required provider was unavailable. Report that part as untested.

Follow the plan returned by Vessel. Return the handoff described in workflows/README.md, including any blocked step.
