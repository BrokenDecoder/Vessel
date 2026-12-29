# Check a local package before handoff

Collect local staging directory, intended companions and supported target list. Follow the [context](../contexts/release.md) and [skill](../skills/blood-release/SKILL.md).

Request the following plan, replacing windows with the intended target if needed.

    {"mode":"plan","text":"release","target":"windows"}

Use the [handoff rules](../workflows/README.md). Trace the binary back to a tested build. Compare the manifest against actual bytes. Run outside the repository and confirm a missing companion fails clearly. Verify notices and documentation in the staged copy. Report unmet conditions explicitly.
