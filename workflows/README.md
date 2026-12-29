# Running a Vessel plan

The Blood program selects ordered roles. Use the Markdown profiles sequentially in the same session. The router cannot launch providers, authorize work or modify projects. A role's changes_source field describes the potential to edit target files. It grants no permission. Treat the supplied stage order as a proposal. A user's read-only request still takes precedence.

## Execution

1. Pick the workflow and target explicitly. Resolve the associated command, context, skill, contracts and verification guides inside the trusted pack. Add the Windows skill on Windows and the parity rule for port, native or optimize.
2. Ask the executable for a plan. Reject an empty result. Read only the current role and shared task brief. The host must validate file paths against its trusted install, including links. Never accept an alternate file path from task text.
3. Use a single writer per checkout. A planning or review stage can design tests without editing. The implementer owns edits to source and test files. A porter implements the declared subset. A Windows porter edits only the host boundary. A docs editor edits documentation only.
4. Record each handoff in a private working directory using examples/handoff.json. Number each stage by position. The two parity and performance stages in optimize intentionally run before and after the change. Preserve both reports.
5. An independent reviewer compares results with the original task, never just the previous stage's summary. Stop on blocked scope or missing required evidence. On a failed check, save a minimal reproduction and return to the owning role. Limit retries to two corrections before reconsidering the approach.
6. End with changed paths, supported behavior, exact tests and their outcomes, untested cases and the rollback point. Never publish, install or change external configuration as part of a plan.

## Profiles

The lean profile loads one skill and role at a time. The review profile is read-only. The port profile adds a frozen parity contract. These profiles and hooks are declarative guidance for a host. The CLI selects plans and context paths, checks [handoff histories](audit.md) and includes a text record example.

| Workflow | Decision | Evidence |
| --- | --- | --- |
| write | Is the requested behavior implemented? | Red and green test with caller impact |
| port | Is the stated subset equivalent? | Reference inputs, outputs and exclusions |
| review | What changes behavior? | Reproducible findings in severity order |
| repair | Has the original failure gone away? | Exact original command rerun |
| native | Is the boundary understood? | ABI, ownership and failure matrix |
| optimize | Is the change worth keeping? | Matched parity and before/after samples |
| release | Does the local package stand alone? | Clean-directory smoke test and hashes |
| evaluate | What did the tests actually show? | Case-level receipts and limitations |
