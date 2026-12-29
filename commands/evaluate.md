# Evaluate an agent workflow

Collect frozen tasks, independent expected results, allowed operations and evaluation scope. Follow the [context](../contexts/evaluate.md) and [skill](../skills/blood-evaluate/SKILL.md).

Request the following plan, replacing windows with the intended target if needed.

    {"mode":"plan","text":"evaluate","target":"windows"}

Use the [handoff rules](../workflows/README.md). Record workflow selection, missing evidence, denied operations and timing separately. Include a control case. For model evaluation record provider and model version without capturing private prompts. Report unmet conditions explicitly.
