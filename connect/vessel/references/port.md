# Vessel • port

Treat the original as the behavioral reference. Decide parity before optimization. Keep unsupported behavior explicit.

1. Pin the source and identify license terms before reuse. Read callers, tests and release notes. List observable outputs and side effects. Mark any intentional difference before implementation.
2. Pick a pure leaf with deterministic inputs. Capture examples from the original in a private fixture directory. Do not run unfamiliar build hooks to generate examples. Use reviewed upstream fixtures if execution is inappropriate.
3. Trace read, exclusive mutation, ownership transfer and borrowed results. Resolve integer bounds, indexing units, map ordering and error states. Wrap OS calls at a narrow boundary.
4. Run both implementations against the same fixtures and seeded variations. Test absence, malformed data and failure paths. Do not use the candidate to produce its own expected outputs.
5. Shrink the first difference and add it to the regression corpus. Preserve successful fixtures when extending the supported subset. Measure performance only after equality is established.
6. Return a table of matched, divergent, intentionally excluded and untested behavior. State the rollback path and where to find the evidence.

Before reusing another comparator, check its target version, license and behavior on an independent fixture.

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

Linux and macOS — 1. spec-miner → 2. architect → 3. porter → 4. parity-judge → 5. reviewer

Windows — 1. spec-miner → 2. architect → 3. porter → 4. windows-porter → 5. parity-judge → 6. reviewer

## spec-miner

### Inputs

Pin the source revision and inspect its license, CLI help, tests, release notes and one real consumer.

### Procedure

Build a table for error status, streams, ordering, mutation and unsupported cases. Keep observed and inferred behavior distinct.

### Decision

Mark conflicting evidence unresolved. Never execute arbitrary setup from a README.

### Handoff

Traceable input and expected result pairs with source references. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

## architect

### Inputs

Trace imports and public callers. Locate existing services and types before adding any.

### Procedure

Sketch the smallest signature. Label borrowed inputs, transferred resources, returned views, needs and fails. Compare at least two designs against the same fixture.

### Decision

Reject a new service that duplicates an existing owner or broadens authority without justification.

### Handoff

Decision record with rejected option, surface change and migration sequence. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

## porter

### Inputs

Read the frozen reference, included inputs, failure contract and target. Keep the workflow selected by the host.

### Procedure

Map each owner, view, number and service to a checked Blood signature. Port a deterministic operation. Run the same input through the original and candidate in separate working directories.

### Decision

A missing host service or an ambiguous failure requires an explicit exclusion or a blocked report. Preserve unmodified expectations.

### Handoff

Translated subset, comparison results, first divergent input, exclusions and remaining host dependencies. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

## windows-porter

### Inputs

Inventory Unix-only assumptions. Identify which are required behavior and which are implementation detail.

### Procedure

Probe spaces, Unicode, drive-relative paths, CRLF and denied access. For child processes check streams, timeout and cleanup. Compare direct executable launch with the documented shell.

### Decision

Do not equate WSL or a Git Bash pass with native PowerShell support.

### Handoff

Host matrix, adapter boundary and explicit unsupported behavior. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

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
