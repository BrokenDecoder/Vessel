# Translate a supported subset to Blood

Record the upstream revision, license, language and host contract in the [decision record](../examples/port-plan.md). Follow the [context](../contexts/port.md) and [skill](../skills/blood-port/SKILL.md).

Request the following plan, replacing windows with the intended target if needed.

    {"mode":"plan","text":"port","target":"windows"}

Use the [handoff rules](../workflows/README.md). Freeze one oracle before translation. Compare success and failure on identical inputs. See the [Git totals example](../examples/numstat/README.md) for a complete comparison.
