---
name: blood-optimize
description: Measure a suspected hotspot. Use when the available evidence includes the following inputs. Frozen corpus, release flags and a user-facing latency or memory goal.
---
## Evidence

Frozen corpus, release flags and a user-facing latency or memory goal. Record who owns the result and which values are observations.

## Work

Verify equality first. Record the baseline, isolate a hotspot with blood profile, make one change and rerun the same corpus. Compare cold and warm samples separately.

Choose one signal first. A startup issue needs new processes. A steady-state loop needs warm-up and a retained result so the optimizer cannot remove the work. Alternate runs and record the distribution. Use allocation or copy counts only when they explain a measured change. Include regressions on small inputs even if the largest fixture improves.

## Accept

The second parity verdict still passes and a repeated gain exceeds the observed measurement spread.

## Stop or narrow the claim

Results disagree, flags differ, or timing variance hides the claimed gain.

Follow the plan returned by Vessel. Return the handoff described in workflows/README.md, including any blocked step.
