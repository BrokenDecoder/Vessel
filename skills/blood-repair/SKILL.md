---
name: blood-repair
description: Resolve a failing Blood build. Use when the available evidence includes the following inputs. First reproducible command and diagnostic.
---
## Evidence

First reproducible command and diagnostic. Record who owns the result and which values are observations.

## Work

Record the exact compiler and store. Reproduce in a clean copy. If a package fails to load, separate a missing dependency from an incompatible manifest. Distinguish a check failure from linker failure.

If a store cannot be opened, compare the full output of blood --version and the compiler file digest with the producer of that store. A version number alone can match across distinct builds. Keep the old store intact. For a cached test, check picked and executed separately. Pin a failing test by name and verify that its package was actually selected.

## Accept

The original command passes with the intended pin. Run the nearest tests and check the original dependent.

## Stop or narrow the claim

A build works only after disabling diagnostics or changing unrelated dependencies.

Follow the plan returned by Vessel. Return the handoff described in workflows/README.md, including any blocked step.
