# Vessel

**Teach a coding assistant to write, port and review [Blood](https://github.com/anomalyco/blood) projects.** Vessel installs a short rule and a local skill. Ask a normal question in a fresh chat and the assistant can load the workflow for that job, including Windows-specific guidance when needed.

[Download for Windows x64](https://github.com/BrokenDecoder/Vessel/raw/refs/heads/windows-x64/Vessel-Windows-x64.zip) · [SHA-256](https://raw.githubusercontent.com/BrokenDecoder/Vessel/windows-x64/Vessel-Windows-x64.zip.sha256) · [Setup and removal](CONNECT.md) · [Workflow walkthrough](PROCESS.md) · [MIT license](LICENSE)

## Connect once

1. Extract the Windows ZIP and double-click **Vessel-Connect.exe**. The unsigned launcher includes its runtime. It detects Codex, Claude Code, OpenCode, Gemini CLI, GitHub Copilot CLI and Google Antigravity.
2. Start a fresh session in a project. Keep your existing model, permissions and project instructions.
3. Try a task with a concrete result.

> Port the Git change summary to Blood for Windows. Preserve the byte stream and exit codes. Show the cases that would catch a broken rename or an overflow.

Vessel puts a rule in each selected assistant’s instructions. The rule applies to Blood and explicit Vessel requests. The skill supplies the relevant references as the assistant works. Its [17 roles](ROSTER.md) run in sequence in one conversation. Vessel never starts another agent, signs in to a service or calls a model. Host settings, context limits and project overrides can affect whether an assistant follows the rule.

### Choose another setup

| Where you work | How to connect |
| --- | --- |
| A single project | Drop its folder onto the Windows launcher to add all project rules. For a smaller change, choose one client in the [setup manual](CONNECT.md). |
| A Git clone on Windows, Linux or macOS | Use Node.js 22 or newer. Run `node vessel-connect.cjs` in the clone. No npm install is needed. |
| Cursor, Cline, Roo Code, Windsurf, Kiro or another AGENTS.md reader | Use project setup. The clients share one skill directory. |
| A local MCP client | Run `node vessel-connect.cjs mcp-config` and merge the printed server entry. It provides two read-only tools. |
| A chat that accepts attachments | Attach [Vessel.md](Vessel.md) and ask the chat to use it for Blood. The file works without access to your disk. |
| An offline or read-only session | Open [guide.html](guide.html) **from disk**. Choose a stage and copy only its guidance. GitHub displays the source of the HTML file. |

From a clone, preview, apply, check or remove the same selection. Replace `node vessel-connect.cjs` with `.\Vessel-Connect.exe` in the Windows package.

```sh
node vessel-connect.cjs connect --dry-run --agents codex,claude
node vessel-connect.cjs connect --agents codex,claude
node vessel-connect.cjs status --agents codex,claude
node vessel-connect.cjs disconnect --agents codex,claude
```

## See the work

![Vessel’s offline guide showing the first step of a Windows port, its inputs, decision and handoff](guide/preview.png)

The [worked Git port](examples/numstat/README.md) reads `git diff --numstat -z` and reports file, binary, insertion and deletion counts. Compare the [Blood implementation](examples/numstat/main.blood) with a [separate reference](examples/numstat/reference.py). Two compilers formatted the same overflow differently. The [six-stage record](examples/windows-port.json) shows how the port ended up with a stable error contract.

| What you need | Workflow | Evidence to expect |
| --- | --- | --- |
| Add behavior | [Write](commands/write.md) | A test that reaches the change and a caller check |
| Translate an existing tool | [Port](commands/port.md) | A [behavior contract](examples/port-plan.md), paired fixtures and mismatches |
| Inspect a diff | [Review](commands/review.md) | Reproducible findings by severity and location |
| Restore a build | [Repair](commands/repair.md) | The original failing command rerun with the intended toolchain |
| Cross a native boundary | [Native](commands/native.md) | ABI, lifetime and failure checks |
| Improve performance | [Optimize](commands/optimize.md) | Matched inputs, correctness and before/after samples |
| Verify a local package | [Release](commands/release.md) | Clean-folder launch results and hashes |
| Evaluate a workflow | [Evaluate](commands/evaluate.md) | [Independent cases](examples/cases/tasks.json) and limitations |

## What has been checked

- The [Blood router](main.blood) covers 24 workflow and target combinations and 97 stage selections. The [offline guide](guide.html) and connector are generated from that catalog.
- On Windows x64, Blood 0.0.25 and 0.0.22 each passed 1,000 router requests and 1,431 history checks. The final solo trial passed 7,168 requests in 3,610 seconds. [Verification](VERIFICATION.md) includes the earlier timeouts, retries and test scope.
- [Port research](research/PORTS.md) documents the Necronomicon survey. [Context measurements](research/IMPROVEMENTS.md) explain what selective loading saves and what it cannot measure.

See [how Vessel works](PROCESS.md) for the router protocol, [CONTRIBUTING.md](CONTRIBUTING.md) to rebuild or extend it and [third-party notices](NOTICE.md) for the bundled runtimes and licenses.
