# Resolve a failing Blood build

Collect first reproducible command and diagnostic. Follow the [context](../contexts/repair.md) and [skill](../skills/blood-repair/SKILL.md).

Request the following plan, replacing windows with the intended target if needed.

    {"mode":"plan","text":"repair","target":"windows"}

Use the [handoff rules](../workflows/README.md). Record the exact compiler and store. Reproduce in a clean copy. If a package fails to load, separate a missing dependency from an incompatible manifest. Distinguish a check failure from linker failure. Report unmet conditions explicitly.
