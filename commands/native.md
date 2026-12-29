# Port a native boundary

Collect header, ownership contract, calling convention and platform. Follow the [context](../contexts/native.md) and [skill](../skills/blood-native/SKILL.md).

Request the following plan, replacing windows with the intended target if needed.

    {"mode":"plan","text":"native","target":"windows"}

Use the [handoff rules](../workflows/README.md). Map fields to the supported ABI. Trace success and error cleanup, reentrancy and who keeps an allocation alive. Use a stub service in tests before connecting real host IO. Report unmet conditions explicitly.
