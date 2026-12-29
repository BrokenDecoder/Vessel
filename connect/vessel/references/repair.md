# Vessel • repair

# Repair a build
Keep the input, dependency graph and original diagnostic together. Identify the earliest failing step and rerun the exact same command after each proposed fix. Make changes only at an implementation stage.

## Evidence

First reproducible command and diagnostic. Record who owns the result and which values are observations.

## Work

Record the exact compiler and store. Reproduce in a clean copy. If a package fails to load, separate a missing dependency from an incompatible manifest. Distinguish a check failure from linker failure.

If a store cannot be opened, compare the full output of blood --version and the compiler file digest with the producer of that store. A version number alone can match across distinct builds. Keep the old store intact. For a cached test, check picked and executed separately. Pin a failing test by name and verify that its package was actually selected.

## Accept

The original command passes with the intended pin. Run the nearest tests and check the original dependent.

## Stop or narrow the claim

A build works only after disabling diagnostics or changing unrelated dependencies.

## Stage order

1. build-resolver → 2. tdd-guide → 3. implementer → 4. reviewer

## build-resolver

### Inputs

Capture compiler identity, workspace pin, lock revision, host and first concrete rejection.

### Procedure

Separate loading, checking, ownership, emission and linking failures. Reduce to one package. Check live signatures and sealed store provenance. Try a single change in a disposable copy.

### Decision

Do not refresh dependencies globally or suppress a checker. Keep a failed reproduction if the cause is external.

### Handoff

Root diagnostic, minimal change, exact rebuild command and verification result. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

## tdd-guide

### Inputs

Read the failing report and neighboring *_tests.blood files. Match the package namespace.

### Procedure

Choose a minimal counterexample and an unaffected neighbor. Capture the red result, then exercise both after implementation. For nondeterminism record the replay token.

### Decision

A refusal or zero picked tests cannot demonstrate the behavioral failure.

### Handoff

Fixture, exact assertion, before and after counts and any missing execution. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

## implementer

### Inputs

Read the approved scope, first failing case, expected caller behavior and package pin. Keep the workflow selected by the host.

### Procedure

Reproduce the failure. Change the smallest owner and its tests. Check the same public call on a normal input and a boundary case. For optimization preserve the original corpus and flags.

### Decision

If a fix changes a public signature, expands needs or removes a failure, account for every affected caller before declaring success.

### Handoff

Changed paths, earlier failure, new result, diagnostics, caller impact and undo steps. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

## reviewer

### Inputs

Read the user request, diff, callers and evidence independently. Keep the workflow selected by the host and preserve the checkout.

### Procedure

Trace a success and a failure from entry to cleanup. Match the claimed tests to the changed behavior. Check the tested build, platform and any edits outside the approved scope.

### Decision

Separate observed defects from questions. A passed router or compiler check alone cannot establish functional correctness.

### Handoff

Severity-ranked findings with file, symbol, trigger, impact and smallest correction. Record residual risks if no defect is reproduced. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.
