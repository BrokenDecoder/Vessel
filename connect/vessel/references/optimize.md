# Vessel • optimize

# Measure a change
Record a baseline before editing. Keep both parity checks and both measurements. If variance obscures the effect, report the uncertainty and keep the simpler version.

## Evidence

Frozen corpus, release flags and a user-facing latency or memory goal. Record who owns the result and which values are observations.

## Work

Verify equality first. Record the baseline, isolate a hotspot with blood profile, make one change and rerun the same corpus. Compare cold and warm samples separately.

Choose one signal first. A startup issue needs new processes. A steady-state loop needs warm-up and a retained result so the optimizer cannot remove the work. Alternate runs and record the distribution. Use allocation or copy counts only when they explain a measured change. Include regressions on small inputs even if the largest fixture improves.

## Accept

The second parity verdict still passes and a repeated gain exceeds the observed measurement spread.

## Stop or narrow the claim

Results disagree, flags differ, or timing variance hides the claimed gain.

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

1. parity-judge → 2. performance-analyst → 3. implementer → 4. parity-judge → 5. performance-analyst

Stages 1–2 establish the baseline. Stages 4–5 repeat the comparison after the change.

## parity-judge

### Inputs

Read the frozen contract and source revision before inspecting the candidate.

### Procedure

Run identical fixtures in isolated directories. Compare stdout, stderr, status and file effects. Minimize the first mismatch while preserving its failure class.

### Decision

Reject candidate-generated expectations and unexplained normalization. Exclude non-repeatable writes from replay.

### Handoff

Matched, divergent, excluded and untested counts plus the smallest reproduction. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

## performance-analyst

### Inputs

Start from passing parity tests and a pinned representative corpus. Record CPU, build flags and cache state.

### Procedure

Separate cold startup from steady work. Profile the owner first. Alternate baseline and candidate runs and report sample count, median and range.

### Decision

Reject a speed claim when semantics, output size or build profiles differ.

### Handoff

Reproducible benchmark recipe, hotspot evidence and decision to keep or revert. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

## implementer

### Inputs

Read the approved scope, first failing case, expected caller behavior and package pin. Keep the workflow selected by the host.

### Procedure

Reproduce the failure. Change the smallest owner and its tests. Check the same public call on a normal input and a boundary case. For optimization preserve the original corpus and flags.

### Decision

If a fix changes a public signature, expands needs or removes a failure, account for every affected caller before declaring success.

### Handoff

Changed paths, earlier failure, new result, diagnostics, caller impact and undo steps. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.
