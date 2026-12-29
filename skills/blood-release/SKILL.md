---
name: blood-release
description: Check a local package before handoff. Use when the available evidence includes the following inputs. Local staging directory, intended companions and supported target list.
---
## Evidence

Local staging directory, intended companions and supported target list. Record who owns the result and which values are observations.

## Work

Trace the binary back to a tested build. Compare the manifest against actual bytes. Run outside the repository and confirm a missing companion fails clearly. Verify notices and documentation in the staged copy.

Check the artifact from a directory containing spaces and Unicode. Preserve raw bytes when unpacking. For example, compare the packaged executable digest with the one in the comparison report. On a disposable copy, remove a required companion and expect an explicit error. Confirm that a configured global cache cannot make this test pass accidentally.

## Accept

A clean consumer can reproduce the documented example using only the stated prerequisites.

## Stop or narrow the claim

The package relies on an undeclared PATH entry, a private cache or a differently sealed store. Never publish from this workflow.

Follow the plan returned by Vessel. Return the handoff described in workflows/README.md, including any blocked step.
