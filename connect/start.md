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
