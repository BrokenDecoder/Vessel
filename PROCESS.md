# How a Blood request moves through Vessel

[Connect an assistant](CONNECT.md) · [Role directory](ROSTER.md) · [Extend the toolkit](CONTRIBUTING.md)

Vessel separates three jobs. The **connector** installs the rule and skill. The **Blood router** defines the order and supporting files for each task. **Your assistant** uses the relevant material, operates under its own permissions and reports the evidence. A single conversation can carry out all the roles.

## Follow a port from start to finish

Consider a request to replace a Python filter that summarizes `git diff --numstat -z`. The filter must work on Windows and preserve error handling. Start by recording the source revision or digest, reuse rights, compiler pin, intended target and observable behavior in a [port plan](examples/port-plan.md).

| Stage | The question to answer | Evidence from the worked port |
| --- | --- | --- |
| 1 · [Spec miner](agents/spec-miner.md) | What must be preserved? | The [independent reference](examples/numstat/reference.py) consumes NUL-terminated byte records. A rename counts as one entry even though it contains two names. |
| 2 · [Architect](agents/architect.md) | Where should platform behavior live? | The [contract](examples/numstat/README.md) keeps borrowed bytes and checked counters in the parser. Only the entry point needs standard I/O. |
| 3 · [Porter](agents/porter.md) | Can the supported subset be expressed in Blood? | The [parser](examples/numstat/main.blood) and [tests](examples/numstat/numstat_tests.blood) handle binary counts, paired paths, bounds and malformed input. |
| 4 · [Windows porter](agents/windows-porter.md) | What changes at the process boundary? | The runtimes printed different overflow diagnostics. The entry point now maps bad input to exit 2, empty stdout and one stable stderr message. |
| 5 · [Parity judge](agents/parity-judge.md) | Do identical inputs produce matching results? | [Eight Git fixtures and 1,000 byte streams](examples/numstat/comparison-025.json) matched. The test harness also [caught five injected defects](examples/numstat/mutations-025.json). |
| 6 · [Reviewer](agents/reviewer.md) | What can the evidence support? | The [history](examples/windows-port.json) covers both tested Windows compilers. It leaves other platforms and performance claims open. |

To try just the fourth stage without modifying any project, run the following from a clone with Node.js 22 or newer.

```sh
node vessel-connect.cjs prompt port windows 4
```

For a full example, run the [filter and comparison](examples/numstat/README.md). If an input disagrees, save the smallest reproducer, correct the port, and replay it against both programs. Changing the reference to hide a disagreement defeats the comparison.

## How automatic loading works

1. **Start a fresh session.** A supported client reads its instruction file. The [short rule](connect/rule.md) points to the installed `SKILL.md` and limits its scope to Blood or explicit Vessel work.
2. **Select the workflow.** The [skill](connect/vessel/SKILL.md) maps the requested outcome to one of eight references. A request to review a port stays read-only. A request to translate a program uses Port. Include [Windows guidance](connect/vessel/references/windows.md) when that is the target.
3. **Work through the roles.** Use the current role’s inputs, procedure, decision and handoff. A role never grants write access. Reuse the user’s permission and respect the project’s compiler pin and instructions.
4. **Check the outcome.** Compare actual results with the agreed contract. Record a finding, evidence and next step. Stop on a failure or blocker. If the same assistant reviews its work, label that as a self-review.

The connector embeds a snapshot of the checked Blood catalog. Ordinary chats need no running server or compiler. Reconnect with a new build to refresh the installed snapshot. To send exactly one stage, copy it from the offline guide or request it with `vessel_guide`.

## Integrate with a host

A host can use the packaged Windows x64 router directly. Each process accepts one UTF-8 JSON object on stdin. Keep requests under 65,536 bytes. Check the exit status, stderr and JSON result before using the output. The supported targets are `windows`, `linux` and `macos`. Selecting a target changes the plan and does not execute tests on that OS.

```powershell
'{"mode":"plan","text":"port","target":"windows"}' | .\bin\vessel.exe
'{"mode":"port","text":"","target":"windows"}' | .\bin\vessel.exe
```

The first request returns the ordered roles with their profile paths and `changes_source` flags. The second returns shared context paths. Unknown selections produce an empty array. Reject an empty result. Assemble the stage heading, [AGENTS.md](AGENTS.md), the chosen command, the context files and the current role once each. Validate local paths against a trusted installation. [Profiles](manifests/profiles.json) and [checkpoints](hooks/checkpoints.json) describe the host’s options. They execute no hooks.

A host that records handoffs should validate each item against the [schema](schemas/handoff.schema.json) and compare the ordered history with the original workflow and target. Keep raw logs private. For example, the following should print `"complete"` in PowerShell 7.

```powershell
$history = Get-Content -Raw examples/windows-port.json
$request = @{ mode = 'audit'
              target = 'windows'
              text = $history }
$request | ConvertTo-Json -Compress | .\bin\vessel.exe
```

Replace the filename with [transcript.json](examples/transcript.json) to see `"blocked"`. The [auditor](workflows/audit.md) also returns `"incomplete"`, `"failed"` and `"invalid"`. It checks the sequence and required fields. It never opens filenames supplied as evidence. Verify the work independently before relying on a complete result.

## What to report

State the supported behavior and intentional differences. Include the exact compiler, target, tests, failing cases and skipped checks. For performance work retain both the baseline and repeat measurements. The [verification record](VERIFICATION.md) demonstrates how to keep failures visible alongside later successful reruns.
