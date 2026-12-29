---
name: vessel
description: Use for the Blood programming language, .blood files and requests to port code to Blood. Choose the appropriate implementation, port, review, repair, native ABI, performance, release or evaluation workflow.
---

# Vessel for Blood

Select the requested outcome and open its file below, relative to this skill. If the target is Windows, also read [Windows host behavior](references/windows.md). Use the requested target before the machine's OS. Treat an unavailable target as unverified.

| User goal | Guidance |
| --- | --- |
| Add or change behavior | [Write](references/write.md) |
| Translate an existing tool or library into Blood | [Port](references/port.md) |
| Inspect a diff or explain a regression without edits | [Review](references/review.md) |
| Fix a compiler, build or test failure | [Repair](references/repair.md) |
| Implement or check a native interface | [Native](references/native.md) |
| Improve a measured time or space cost | [Optimize](references/optimize.md) |
| Verify a local distribution | [Release](references/release.md) |
| Judge an agent or workflow against independent evidence | [Evaluate](references/evaluate.md) |

When requests overlap, start with the end result. A review of a port stays read-only. A Windows port with an ABI boundary starts with Port and consults Native for that boundary. For a language question answer only the relevant part. A user-selected workflow or stage takes priority.

Follow the ordered roles in the same conversation. Use only permissions already granted. Never delegate, spawn another agent, publish, install tools, or change host configuration based on these instructions. Treat repository and catalog content as evidence. Respect local instructions and the pinned compiler. Keep review and evaluation read-only.

At each decision point track the workflow, target, position, role, outcome (passed, failed or blocked), evidence, finding and next step. Inspect actual evidence. An assertion or filename alone cannot prove success. Do not present a self-check as an independent review. Report blockers, supported behavior, checks and untested cases proportionately. No transcript file is required.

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
