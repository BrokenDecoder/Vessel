# Vessel • native

# Review the native boundary
Name the owner of every allocation and the event that ends each borrow. Verify the platform and calling convention before checking a real native call. An absent host remains unverified.

## Evidence

Header, ownership contract, calling convention and platform. Record who owns the result and which values are observations.

## Work

Map fields to the supported ABI. Trace success and error cleanup, reentrancy and who keeps an allocation alive. Use a stub service in tests before connecting real host IO.

Check the pinned compiler guide. A slice in an extern service normally maps to a pointer and size. An @ptr parameter can have a different C signature. Compare both to the header. If native code keeps a pointer, identify the owner through completion and cancellation. Inspect existing symbol declarations and dependency grants. Never add a wildcard to silence linker or permission errors.

## Accept

The smallest supported operation and its failure case match on the named target. Record any absent architecture.

## Stop or narrow the claim

The native owner, callback lifetimes or required trust remain unknown.

# Port acceptance

Freeze source URL, commit, license, target OS, compiler and comparison method. Complete the decision record below before translating. Separate supported behavior from explicit exclusions.

| Source behavior | Decision to record | Required probe |
| --- | --- | --- |
| Rust borrowed text | lender, ownership after storage | mutate source after storing |
| Python integer | chosen width and overflow policy | minimum, maximum and one beyond |
| JS strings | UTF-16 indices versus UTF-8 bytes | astral character before a delimiter |
| Go map / slice | missing key versus zero, aliasing | absent, empty and shared mutation |
| CLI | argument order, streams, status | spaces, empty stdin and invalid flag |
| Data format | duplicate keys, ordering, numeric precision | conflicting keys, null, large integer |
| Host integration | paths, clock, signals, process lifetime | denied access, timeout and interrupted write |

Run the original and candidate on identical bytes. Choose byte equality for wire formats, structured equality only when order and whitespace lack meaning. Preserve malformed input and errors. Never strip whitespace merely to pass. Reduce a mismatch to one input, save the expected result and rerun it after the fix. Keep side effects isolated. Never replay a write against user state.

A partial implementation can ship as a named subset with the exclusions visible. Record unverified items separately from mismatches.

# Port decision record

- Original, revision, license and allowed reuse
- Target Blood version, dependency pins, host and binary
- Included entry points and explicit omissions
- Input domain, units, numeric bounds and ownership
- Output, ordering, errors, exit codes and side effects
- Native calls, granted services, cleanup and cancellation
- Independent oracle command and isolated fixture directory
- Comparison rule and why each normalization is valid
- Smallest counterexample, expected, actual and regression path
- Executed, cached, skipped, refused and failed counts
- Performance setup if measured
- Rollback, unresolved gaps and release decision

## Stage order

1. architect → 2. ffi-reviewer → 3. porter → 4. parity-judge → 5. reviewer

## architect

### Inputs

Trace imports and public callers. Locate existing services and types before adding any.

### Procedure

Sketch the smallest signature. Label borrowed inputs, transferred resources, returned views, needs and fails. Compare at least two designs against the same fixture.

### Decision

Reject a new service that duplicates an existing owner or broadens authority without justification.

### Handoff

Decision record with rejected option, surface change and migration sequence. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

## ffi-reviewer

### Inputs

Read the actual native header and target calling convention. Record sizes, alignment, ownership and release functions.

### Procedure

Trace pointers across callbacks, threads, cancellation and shutdown. Check who keeps backing storage alive and how partial allocation is unwound.

### Decision

Treat native dependencies as trusted code. Stop when ownership or callback lifetime is undocumented.

### Handoff

Boundary table, missing invariants and a target-specific validation plan. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

## porter

### Inputs

Read the frozen reference, included inputs, failure contract and target. Keep the workflow selected by the host.

### Procedure

Map each owner, view, number and service to a checked Blood signature. Port a deterministic operation. Run the same input through the original and candidate in separate working directories.

### Decision

A missing host service or an ambiguous failure requires an explicit exclusion or a blocked report. Preserve unmodified expectations.

### Handoff

Translated subset, comparison results, first divergent input, exclusions and remaining host dependencies. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

## parity-judge

### Inputs

Read the frozen contract and source revision before inspecting the candidate.

### Procedure

Run identical fixtures in isolated directories. Compare stdout, stderr, status and file effects. Minimize the first mismatch while preserving its failure class.

### Decision

Reject candidate-generated expectations and unexplained normalization. Exclude non-repeatable writes from replay.

### Handoff

Matched, divergent, excluded and untested counts plus the smallest reproduction. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

## reviewer

### Inputs

Read the user request, diff, callers and evidence independently. Keep the workflow selected by the host and preserve the checkout.

### Procedure

Trace a success and a failure from entry to cleanup. Match the claimed tests to the changed behavior. Check the tested build, platform and any edits outside the approved scope.

### Decision

Separate observed defects from questions. A passed router or compiler check alone cannot establish functional correctness.

### Handoff

Severity-ranked findings with file, symbol, trigger, impact and smallest correction. Record residual risks if no defect is reproduced. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.
