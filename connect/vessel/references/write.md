# Vessel • write

Implement one observable behavior. Identify its owner, write the failure case, then deliver the smallest checked change.

1. Locate the owner and at least one caller. Record the expected value or failure on a concrete input. Inspect package.blood, workspace.blood and package.lock where present.
2. Add a failing test in a sibling *_tests.blood in the same namespace. For pure logic exercise empty, ordinary and boundary inputs. For files use an isolated filesystem layer where supported.
3. Sketch the public signature in result, needs, fails order. Keep borrowed data within its lender. Choose the smallest owned result sufficient for callers. Use a typed error when two failures drive different decisions.
4. Implement the pure transformation. Connect host IO in main only after the test passes. Confirm limits on raw bytes and decoded data independently. Keep machine output on stdout.
5. Run the verification rules. Deliver changed files, public contract changes, evidence and remaining risks.

Example contract for reading a record — strip exactly one LF or CRLF. Preserve a bare CR. Check length before subtraction and ASCII boundaries before slicing.

For a service boundary, first test the pure transformation. When the pinned toolchain supports it, use std.sys.MemFs for file tests and std.sys.Stdio.Capture for output. Include a failure layer such as BrokenPipe. A deterministic seeded test should record the failing seed and minimal input. The port example shows how to keep invalid input distinct from empty output.

## Stage order

1. planner → 2. tdd-guide → 3. implementer → 4. ownership-reviewer → 5. reviewer

## planner

### Inputs

Read the request, workspace pin, package boundaries and caller tests. Trace a single example to the owning symbol.

### Procedure

Separate the pure decision from filesystem, process or network effects. List dependencies and an acceptance test per step.

### Decision

Stop if two interpretations change the observable result. Name the decision for the caller.

### Handoff

Ordered work units with owners, prerequisites, tests and rollback. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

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

## ownership-reviewer

### Inputs

Start at a changed signature. Label parameters read, mut or move and identify every source allowed by from.

### Procedure

Check branch joins, loop carries, error exits and deferred cleanup. Follow each borrowed result to its final use. Check whether a clone copies the owner or only a holder.

### Decision

Flag any fix that extends a view beyond a temporary or silently introduces a heap copy per iteration.

### Handoff

Value timeline, first invalid use, proposed signature and regression input. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

## reviewer

### Inputs

Read the user request, diff, callers and evidence independently. Keep the workflow selected by the host and preserve the checkout.

### Procedure

Trace a success and a failure from entry to cleanup. Match the claimed tests to the changed behavior. Check the tested build, platform and any edits outside the approved scope.

### Decision

Separate observed defects from questions. A passed router or compiler check alone cannot establish functional correctness.

### Handoff

Severity-ranked findings with file, symbol, trigger, impact and smallest correction. Record residual risks if no defect is reproduced. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.
