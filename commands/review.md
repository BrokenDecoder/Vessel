# Review Blood changes

Read the original request and compare the diff with its callers. Keep the checkout read-only. Follow the [context](../contexts/review.md) and [skill](../skills/blood-review/SKILL.md).

Request the following plan, replacing windows with the intended target if needed.

    {"mode":"plan","text":"review","target":"windows"}

Use the [handoff rules](../workflows/README.md). Rank reproducible findings by severity. State the tested scope and untested risks even if the change passes.
