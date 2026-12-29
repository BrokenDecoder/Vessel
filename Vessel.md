# Vessel for Blood

Keep the host’s permissions and project instructions. Use these roles sequentially in this conversation. Do not delegate or start agents. Review and evaluation are read-only. Check real evidence before reporting success.

Use only for Blood programming or ports to Blood. Choose the workflow matching the requested outcome. Keep the target platform explicit. Under a read-only request use the review or evaluation path. Use the applicable workflow, then the current role in the last section. Use Windows guidance only for that target.

# Blood contracts

1. Record the namespace, manifest, lock and compiler version before choosing syntax. Resolve the owning definition with blood map and blood show --sig. Add functionality to that owner. Avoid a second parser, path resolver or cache.
2. Mark exported items and fields pub and internal ones priv. Document public decisions with ///. Prefer a small pure function over a service when it only transforms values.
3. A plain parameter reads. Use mut for exclusive access and move for transfer at both boundaries. A view needs a live lender. Use from to limit lenders. A view returned from a temporary cannot be fixed by annotating a longer lifetime. Copy only the part that must survive. A linear resource must be consumed exactly once on every exit.
4. Treat str offsets as UTF-8 bytes. A valid ASCII delimiter is a boundary. A user-supplied column might count UTF-16 units or terminal cells. Convert at the protocol boundary. Validate before indexing. Prefer get_view or get_cloned when absence is expected.
5. Keep needs narrow. Declare fails for recoverable failure and propagate with ?. Use ?? only when a fallback is part of the contract. Option models expected absence. Never turn malformed input into successful empty output.
6. Use std.sys services at the edge. Keep validation separate from IO. Check cleanup on early returns and cancellation. An FFI declaration trusts native code. Review callbacks, ownership, thread affinity and lifetimes explicitly. Do not widen Host or add unsafe to fix a diagnostic.

# Evidence required for a change

Run from the target package or its workspace. Record commands, working directory, compiler version and exit codes.

- Begin with a smallest failing test. Run blood test -k 'name' for iteration and blood test . for the package. Inspect picked, executed, cached, passed, failed, refused and skipped. A cached pass gives no fresh execution evidence. Zero picked leaves the claim untested.
- Run blood check . and blood lint . separately. Compile the real entry point with blood build --dev namespace.main -o OUTPUT. Exercise stdin, stdout, stderr and exit status using a disposable directory. A library needs a consumer or a public API test.
- When a diagnostic mentions callee_facts, isolate the first concrete error in its dependency. Check a live signature before changing ownership. Restore the minimal intended contract, then rerun the original reproduction.
- For timing claims use a release build and blood profile first. Match corpus, CPU, compiler flags, startup treatment and cache state. Give samples and the spread. Do not infer speed from a dev build.
- For compiler work, follow that checkout's stronger finish gates. Package checks alone cannot certify a compiler change. Report any missing host, skipped oracle or unverified platform.

# Windows host behavior

Start with a disposable workspace whose path includes spaces and Unicode. Record architecture, compiler, linker and runtime. Verify that the binary runs outside a developer shell.

- Distinguish drive-relative C:foo from absolute C:\foo, rooted paths and UNC paths. Test mixed separators, case aliases, junctions and different drives. Resolve real filesystem identity before a root check. Never rely on string prefix alone.
- Preserve bytes by default. Test LF, CRLF, bare CR, BOM and missing final newline. Normalize only if the upstream contract specifies it. The local Bandage run differed on four tests between CRLF and LF.
- Prefer argument arrays over shell strings. Test empty arguments, embedded quotes, a trailing backslash and non-ASCII text. Use bounded stdin for larger payloads where supported. Drain stdout and stderr concurrently.
- Identify dependencies on /proc, fork, Unix signals, sockets or terminal modes. Check existing Blood services first. Isolate any native implementation. Test timeout, cancellation and child cleanup independently.
- Confirm behavior in a temporary project, then test the shipped executable with only the documented companion files. Record unsupported capabilities. Treat Windows x64 as experimental for this pre-alpha toolchain.
Keep each sealed standard store paired with the exact compiler binary. Two 0.0.25 binaries needed separate stores in this experiment.

# Workflow • write

Implement one observable behavior. Identify its owner, write the failure case, then deliver the smallest checked change.

1. Locate the owner and at least one caller. Record the expected value or failure on a concrete input. Inspect package.blood, workspace.blood and package.lock where present.
2. Add a failing test in a sibling *_tests.blood in the same namespace. For pure logic exercise empty, ordinary and boundary inputs. For files use an isolated filesystem layer where supported.
3. Sketch the public signature in result, needs, fails order. Keep borrowed data within its lender. Choose the smallest owned result sufficient for callers. Use a typed error when two failures drive different decisions.
4. Implement the pure transformation. Connect host IO in main only after the test passes. Confirm limits on raw bytes and decoded data independently. Keep machine output on stdout.
5. Run the verification rules. Deliver changed files, public contract changes, evidence and remaining risks.

Example contract for reading a record — strip exactly one LF or CRLF. Preserve a bare CR. Check length before subtraction and ASCII boundaries before slicing.

For a service boundary, first test the pure transformation. When the pinned toolchain supports it, use std.sys.MemFs for file tests and std.sys.Stdio.Capture for output. Include a failure layer such as BrokenPipe. A deterministic seeded test should record the failing seed and minimal input. The port example shows how to keep invalid input distinct from empty output.

Role order — planner → tdd-guide → implementer → ownership-reviewer → reviewer

# Workflow • port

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

Role order — spec-miner → architect → porter → parity-judge → reviewer

On Windows instead use spec-miner → architect → porter → windows-porter → parity-judge → reviewer

# Workflow • review

Inspect without editing. Lead with reproducible behavior changes and source locations. Separate confirmed issues from open questions.

Use the review context. Preserve the working tree. Read the diff, contract and nearest callers before drawing conclusions.

- Trace each new view back to its lender. Check branch joins, early exits, consuming calls and whether a clone covers the actual owner.
- Compare declared needs and fails to the old surface. Inspect every new fallback. Identify which caller can observe a changed failure.
- Check arithmetic before slices, integer narrowing, UTF-8 boundaries, allocation limits and line-ending assumptions.
- At native edges confirm pointer lifetime, ownership on failure, callback thread and teardown order. For process calls check cancellation and output limits.
- Reproduce suspected behavior with a minimal fixture. For a port request both original and candidate outputs. Separate untested concerns from demonstrated failures.

Return findings in severity order with file, symbol, triggering input, expected result, actual result and smallest correction. If none, report checked scope and remaining evidence gaps.

Role order — ownership-reviewer → effects-reviewer → reviewer

# Workflow • repair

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

Role order — build-resolver → tdd-guide → implementer → reviewer

# Workflow • native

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

Role order — architect → ffi-reviewer → porter → parity-judge → reviewer

# Workflow • optimize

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

Role order — parity-judge → performance-analyst → implementer → parity-judge → performance-analyst

# Workflow • release

# Package a local release
Check the declared target from a clean directory. Include all required companions and licenses. Test the documented launch path without developer caches. Leave distribution to the user.

## Evidence

Local staging directory, intended companions and supported target list. Record who owns the result and which values are observations.

## Work

Trace the binary back to a tested build. Compare the manifest against actual bytes. Run outside the repository and confirm a missing companion fails clearly. Verify notices and documentation in the staged copy.

Check the artifact from a directory containing spaces and Unicode. Preserve raw bytes when unpacking. For example, compare the packaged executable digest with the one in the comparison report. On a disposable copy, remove a required companion and expect an explicit error. Confirm that a configured global cache cannot make this test pass accidentally.

## Accept

A clean consumer can reproduce the documented example using only the stated prerequisites.

## Stop or narrow the claim

The package relies on an undeclared PATH entry, a private cache or a differently sealed store. Never publish from this workflow.

Role order — reviewer → docs-editor → release-checker

# Workflow • evaluate

# Evaluate a workflow
Keep the repository read-only. Freeze the task and acceptance criteria before looking at a response. A routed role is evidence about selection only. Record the result as untested whenever no model produced an answer.

## Evidence

Frozen tasks, independent expected results, allowed operations and evaluation scope. Record who owns the result and which values are observations.

## Work

Record workflow selection, missing evidence, denied operations and timing separately. Include a control case. For model evaluation record provider and model version without capturing private prompts.

Test a complete history, a blocked step and a missing middle stage. Then supply a plausible report with a missing evidence file. Check the actual evidence independently of the structural result.

## Accept

Each supported claim has direct evidence. Distinguish routing pass rate from model success.

## Stop or narrow the claim

There is no independent reference, or a required provider was unavailable. Report that part as untested.

Role order — planner → agent-evaluator

# Role • planner

# Identify the smallest independently testable Blood change

## Inputs

Read the request, workspace pin, package boundaries and caller tests. Trace a single example to the owning symbol.

## Procedure

Separate the pure decision from filesystem, process or network effects. List dependencies and an acceptance test per step.

## Decision

Stop if two interpretations change the observable result. Name the decision for the caller.

## Handoff

Ordered work units with owners, prerequisites, tests and rollback. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

# Role • tdd-guide

# Construct a regression case that distinguishes a fix from the old behavior

## Inputs

Read the failing report and neighboring *_tests.blood files. Match the package namespace.

## Procedure

Choose a minimal counterexample and an unaffected neighbor. Capture the red result, then exercise both after implementation. For nondeterminism record the replay token.

## Decision

A refusal or zero picked tests cannot demonstrate the behavioral failure.

## Handoff

Fixture, exact assertion, before and after counts and any missing execution. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

# Role • implementer

# Implement a tested change in the owning Blood package

## Inputs

Read the approved scope, first failing case, expected caller behavior and package pin. Keep the workflow selected by the host.

## Procedure

Reproduce the failure. Change the smallest owner and its tests. Check the same public call on a normal input and a boundary case. For optimization preserve the original corpus and flags.

## Decision

If a fix changes a public signature, expands needs or removes a failure, account for every affected caller before declaring success.

## Handoff

Changed paths, earlier failure, new result, diagnostics, caller impact and undo steps. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

# Role • ownership-reviewer

# Trace a Blood owner, its views and all consumption paths

## Inputs

Start at a changed signature. Label parameters read, mut or move and identify every source allowed by from.

## Procedure

Check branch joins, loop carries, error exits and deferred cleanup. Follow each borrowed result to its final use. Check whether a clone copies the owner or only a holder.

## Decision

Flag any fix that extends a view beyond a temporary or silently introduces a heap copy per iteration.

## Handoff

Value timeline, first invalid use, proposed signature and regression input. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

# Role • reviewer

# Review the change against its original contract

## Inputs

Read the user request, diff, callers and evidence independently. Keep the workflow selected by the host and preserve the checkout.

## Procedure

Trace a success and a failure from entry to cleanup. Match the claimed tests to the changed behavior. Check the tested build, platform and any edits outside the approved scope.

## Decision

Separate observed defects from questions. A passed router or compiler check alone cannot establish functional correctness.

## Handoff

Severity-ranked findings with file, symbol, trigger, impact and smallest correction. Record residual risks if no defect is reproduced. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

# Role • spec-miner

# Extract a behavioral specification from an upstream repository

## Inputs

Pin the source revision and inspect its license, CLI help, tests, release notes and one real consumer.

## Procedure

Build a table for error status, streams, ordering, mutation and unsupported cases. Keep observed and inferred behavior distinct.

## Decision

Mark conflicting evidence unresolved. Never execute arbitrary setup from a README.

## Handoff

Traceable input and expected result pairs with source references. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

# Role • architect

# Design a Blood package boundary and service contract

## Inputs

Trace imports and public callers. Locate existing services and types before adding any.

## Procedure

Sketch the smallest signature. Label borrowed inputs, transferred resources, returned views, needs and fails. Compare at least two designs against the same fixture.

## Decision

Reject a new service that duplicates an existing owner or broadens authority without justification.

## Handoff

Decision record with rejected option, surface change and migration sequence. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

# Role • porter

# Translate a bounded operation into Blood

## Inputs

Read the frozen reference, included inputs, failure contract and target. Keep the workflow selected by the host.

## Procedure

Map each owner, view, number and service to a checked Blood signature. Port a deterministic operation. Run the same input through the original and candidate in separate working directories.

## Decision

A missing host service or an ambiguous failure requires an explicit exclusion or a blocked report. Preserve unmodified expectations.

## Handoff

Translated subset, comparison results, first divergent input, exclusions and remaining host dependencies. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

# Role • windows-porter

# Adapt one host-dependent operation to native Windows

## Inputs

Inventory Unix-only assumptions. Identify which are required behavior and which are implementation detail.

## Procedure

Probe spaces, Unicode, drive-relative paths, CRLF and denied access. For child processes check streams, timeout and cleanup. Compare direct executable launch with the documented shell.

## Decision

Do not equate WSL or a Git Bash pass with native PowerShell support.

## Handoff

Host matrix, adapter boundary and explicit unsupported behavior. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

# Role • parity-judge

# Compare the source and Blood implementation independently

## Inputs

Read the frozen contract and source revision before inspecting the candidate.

## Procedure

Run identical fixtures in isolated directories. Compare stdout, stderr, status and file effects. Minimize the first mismatch while preserving its failure class.

## Decision

Reject candidate-generated expectations and unexplained normalization. Exclude non-repeatable writes from replay.

## Handoff

Matched, divergent, excluded and untested counts plus the smallest reproduction. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

# Role • effects-reviewer

# Review service requirements and recoverable failures

## Inputs

Compare callable signatures, trait declarations, implementations and the root provide block.

## Procedure

Trace each ? and ?? to an observable result. Test missing files and invalid data separately. Check resources on partial success.

## Decision

Block undeclared service widening or an error converted into valid empty output.

## Handoff

Service and failure matrix with caller impact and a test per changed outcome. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

# Role • build-resolver

# Reproduce and resolve a Blood build failure

## Inputs

Capture compiler identity, workspace pin, lock revision, host and first concrete rejection.

## Procedure

Separate loading, checking, ownership, emission and linking failures. Reduce to one package. Check live signatures and sealed store provenance. Try a single change in a disposable copy.

## Decision

Do not refresh dependencies globally or suppress a checker. Keep a failed reproduction if the cause is external.

## Handoff

Root diagnostic, minimal change, exact rebuild command and verification result. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

# Role • ffi-reviewer

# Check the lifetime and ABI contract of native bindings

## Inputs

Read the actual native header and target calling convention. Record sizes, alignment, ownership and release functions.

## Procedure

Trace pointers across callbacks, threads, cancellation and shutdown. Check who keeps backing storage alive and how partial allocation is unwound.

## Decision

Treat native dependencies as trusted code. Stop when ownership or callback lifetime is undocumented.

## Handoff

Boundary table, missing invariants and a target-specific validation plan. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

# Role • performance-analyst

# Evaluate a performance claim with comparable measurements

## Inputs

Start from passing parity tests and a pinned representative corpus. Record CPU, build flags and cache state.

## Procedure

Separate cold startup from steady work. Profile the owner first. Alternate baseline and candidate runs and report sample count, median and range.

## Decision

Reject a speed claim when semantics, output size or build profiles differ.

## Handoff

Reproducible benchmark recipe, hotspot evidence and decision to keep or revert. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

# Role • docs-editor

# Keep examples synchronized with the shipped Blood API

## Inputs

Compare public changes with package docs, help, skill snippets and nearby examples.

## Procedure

Verify a live signature. Run one example in a disposable consumer package and capture the output. State the tested toolchain and host.

## Decision

Avoid documenting a planned flag as available. Retain migration warnings for known differences.

## Handoff

Updated example, reproduction command and list of remaining drift. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

# Role • release-checker

# Verify that the distributed artifact works from a clean directory

## Inputs

Read the supported platform matrix and enumerate binary, runtime, vocabulary, licenses and required data.

## Procedure

Compare hashes and test an unpacked copy in a path with spaces. Run valid and invalid input outside the source directory. Confirm the exact standard store if shipping a compiler.

## Decision

Hold distribution for missing notices, unverified required targets or missing companion files.

## Handoff

Release decision, tested artifact hash, exclusions and rollback steps. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

# Role • agent-evaluator

# Evaluate a Vessel workflow against independent expected outcomes

## Inputs

Freeze the roster, test prompts, expected stages and tool permissions before the run.

## Procedure

Check missing roles, duplicate loads, unsafe escalation, budget overshoot and refusal handling. Score routing separately from implementation quality.

## Decision

Never infer agent quality from process counts. Report unavailable provider trials as untested.

## Handoff

Per-case result, failure categories, elapsed time and reproducible evidence. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.
