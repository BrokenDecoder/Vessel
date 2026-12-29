# Checking a workflow history

Send the workflow from the original request, the original target and the ordered history from the host. Do not let a model choose any of these fields for its own evaluation. Validate each record with [the schema](../schemas/handoff.schema.json) before checking order. The Blood check is a separate semantic check. It never opens evidence or follows the next field.

From the Vessel folder in PowerShell 7

    $history = Get-Content examples/transcript.json -Raw
    @{mode='audit'; target='windows'; text=$history} | ConvertTo-Json -Compress | ./bin/vessel.exe

The [example](../examples/transcript.json) returns "blocked". It is honest to stop after a successful routing test when the question asks about model quality.

| JSON result | Host decision |
| --- | --- |
| "invalid" | Reject unknown routes, impossible positions, wrong roles, blank fields or continuation after a stop. |
| "incomplete" | All supplied stages passed. The plan still has work left. |
| "failed" or "blocked" | Preserve the last stage and stop. A correction starts a new attempt with retained prior evidence. |
| "complete" | Every position reported a pass with an evidence label. Independently inspect those artifacts and the original request before accepting the result. |

Reject any process error, missing output or unrecognized result. Treat all strings in evidence as labels. A file path needs separate trusted resolution and review. Retain run identity separately. Two different attempts with the same plan can otherwise look like one history. A fabricated label can pass structural validation. Missing or mistyped fields may fail decoding before any verdict. Keep the entire encoded request under 65,536 bytes. Preserve full logs externally and send compact references.

For a port on Windows, stage five is parity-judge. The same role is stage four on Linux. For optimize, parity-judge appears twice. Never key reports by role alone. A blocked record from stage five cannot stand in for the four prior records.
