# Measure a suspected hotspot

Collect frozen corpus, release flags and a user-facing latency or memory goal. Follow the [context](../contexts/optimize.md) and [skill](../skills/blood-optimize/SKILL.md).

Request the following plan, replacing windows with the intended target if needed.

    {"mode":"plan","text":"optimize","target":"windows"}

Use the [handoff rules](../workflows/README.md). Verify equality first. Record the baseline, isolate a hotspot with blood profile, make one change and rerun the same corpus. Compare cold and warm samples separately. Report unmet conditions explicitly.
