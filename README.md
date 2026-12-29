![Vessel](guide/vessel.svg)

# Blood workflows for coding agents

Vessel helps your assistant write, port and review [Blood](https://github.com/anomalyco/blood) code. Describe the task and target platform in plain language. Your assistant can then load the matching rules automatically.

**[Windows x64 ZIP](https://github.com/BrokenDecoder/Vessel/raw/refs/heads/windows-x64/Vessel-Windows-x64.zip)** · **[Source ZIP (Node.js)](https://github.com/BrokenDecoder/Vessel/archive/refs/heads/main.zip)**<br>
[Setup](CONNECT.md) · [Walkthrough](PROCESS.md) · [Verification](VERIFICATION.md)

> [!TIP]
> **Try it without installing.** Open [Vessel.md](Vessel.md), choose **Download raw file**, then attach the file to a chat and ask the assistant to use Vessel for Blood.

## Connect once

Vessel adds a short rule and a local skill to each detected profile. It supports **Codex**, **Claude Code**, **OpenCode**, **Gemini CLI**, **GitHub Copilot CLI** and **Google Antigravity**.

1. **Check the Windows download.** Compare the ZIP’s SHA-256 with the [published checksum](https://raw.githubusercontent.com/BrokenDecoder/Vessel/windows-x64/Vessel-Windows-x64.zip.sha256) before extracting it. The launcher is unsigned and includes its own runtime.
2. **Connect your assistants.** Double-click **Vessel-Connect.exe** in the extracted folder. To preview changes first, run `.\Vessel-Connect.exe connect --dry-run` there in PowerShell.

<details>
<summary><strong>Use Node.js on Windows, Linux or macOS</strong></summary>

Use **Node.js 22 or later**. You can skip npm and the Blood compiler. Only the Windows x64 ZIP includes the standalone launcher.

- **Without Git** — Extract the [source ZIP](https://github.com/BrokenDecoder/Vessel/archive/refs/heads/main.zip) and open a terminal in `Vessel-main`.
- **With Git** — Run `git clone --depth 1 https://github.com/BrokenDecoder/Vessel.git`, then `cd Vessel`. This skips the Windows archive branch.

Run `node vessel-connect.cjs connect --dry-run` to preview changes. To connect all detected profiles, run this command from the same folder.

```sh
node vessel-connect.cjs
```

To connect only specific assistants, use the [client IDs](CONNECT.md). For example, `node vessel-connect.cjs connect --agents codex,claude` selects Codex and Claude Code.

</details>

<details>
<summary><strong>Set up a project for Cursor, Cline, Roo Code, Windsurf or Kiro</strong></summary>

Drop the project folder onto **Vessel-Connect.exe** to add all supported project rules. The clients share one skill in `.agents/skills/vessel/`. Review the changes before committing them.

For one client, run `node vessel-connect.cjs connect --project "../my project" --agents cursor` from a Vessel checkout with Node.js 22 or later. Replace the sample path with your project folder.

The [setup guide](CONNECT.md) lists all 12 project selections, including generic `AGENTS.md` support, and explains which clients share files.

</details>

<details>
<summary><strong>Use a read-only MCP server or the offline guide</strong></summary>

**MCP** — Run `node vessel-connect.cjs mcp-config` from a checkout. Add the `vessel` entry to your [MCP client](CONNECT.md) and restart it. The client decides when to request a plan or stage. Neither tool can run commands.

**Offline** — Open `guide.html` **from disk** after extracting or cloning Vessel. Pick a workflow, platform and stage, then choose **Copy stage guidance**. The [guide manual](guide/README.md) also explains how to save the full attachment.

</details>

## Check your first session

Start a fresh chat in your project and ask for a plan.

> Which instructions did you load for Blood? List the stages for a Windows port in order and tell me what evidence to collect first. Don’t edit anything.

Look for **six stages**. The first pins the source revision, checks the license and records sample inputs, outputs and exit codes. The fourth covers Windows.

Your assistant works through the stages in one conversation. Vessel never launches another agent, calls a model or changes permissions. Each client controls which instructions it loads.

<details>
<summary><strong>Check the installation, troubleshoot loading or disconnect</strong></summary>

Check the files on disk from a checkout. In the Windows package, replace `node vessel-connect.cjs` with `.\Vessel-Connect.exe`.

```sh
node vessel-connect.cjs status
```

If detection missed your assistant, select it by [client ID](CONNECT.md). A ready status confirms the files on disk. If the rule is missing in chat, check the active profile, workspace trust, context limits and project overrides. Ask it to open the installed skill if needed. Codex calls it `blood-vessel`.

To remove Vessel from Codex only, run `node vessel-connect.cjs disconnect --agents codex`. See [setup and removal](CONNECT.md) for other clients, project installations and MCP settings.

</details>

## A Windows port in practice

The [worked example](examples/numstat/README.md) ports a Python filter for `git diff --numstat -z` to Blood. A rename has two filenames but counts as one change. With one rename, one text edit and one binary file, the [Blood program](examples/numstat/main.blood) returns this summary.

```
{
  "files": 3,
  "binaries": 1,
  "added": 7,
  "deleted": 2
}
```

The first comparison found that two Blood versions printed different errors for the same overflowing number. Both builds now exit with code `2`, write the same error to stderr and leave stdout empty. Tests against the [Python reference](examples/numstat/reference.py) caught all five planted defects on both [0.0.22](examples/numstat/mutations-022.json) and [0.0.25](examples/numstat/mutations-025.json).

[Run the example](examples/numstat/README.md) · [Read the six-stage record](examples/windows-port.json) · [Start a port plan](examples/port-plan.md)

## Choose a workflow

Open `guide.html` from the extracted folder to explore [17 roles](ROSTER.md) across eight workflows. Select a stage to see its instructions and the evidence you’ll need. Review and evaluation are read-only.

![Vessel’s offline guide showing the six stages of a Windows port and the inputs, procedure and decision for stage one](guide/preview.png)

| Workflow | What to ask for |
| :--- | :--- |
| [Write](commands/write.md) | Add a feature and test it through a caller. |
| [Port](commands/port.md) | Compare the original and the translation on identical inputs. |
| [Review](commands/review.md) | Rank reproducible findings by severity and location. |
| [Repair](commands/repair.md) | Reproduce a failure and rerun the original command after the fix. |
| [Native](commands/native.md) | Check calling conventions, lifetimes and failure paths. |
| [Optimize](commands/optimize.md) | Measure the same workload before and after a change. |
| [Release](commands/release.md) | Verify package hashes and launch from a clean folder. |
| [Evaluate](commands/evaluate.md) | Score a workflow against [independent cases](examples/cases/tasks.json). |

From a checkout, run `node vessel-connect.cjs prompt port windows 4` to print the Windows porter’s instructions for stage four without connecting an assistant.

## Verification

[![Verify Vessel on Windows, Linux and macOS](https://github.com/BrokenDecoder/Vessel/actions/workflows/verify.yml/badge.svg?branch=main)](https://github.com/BrokenDecoder/Vessel/actions/workflows/verify.yml)

- **Connector** — GitHub Actions tests the script and read-only MCP interface on Windows, Ubuntu and macOS. Windows also builds and tests the standalone launcher.
- **Blood router** — Native tests ran on Windows x64 with Blood 0.0.22 and 0.0.25. Each passed 1,000 requests and 1,431 workflow history checks. The [verification log](VERIFICATION.md) covers the hour-long trial, retries and limitations.
- **Context size** — Across [97 stage selections](research/stages.csv), one stage used 1,382–2,091 tokens of guidance versus 7,204 for the full set. The [measurement](research/IMPROVEMENTS.md) covers guidance alone and cannot predict cost or model quality.

[Contribute](CONTRIBUTING.md) · [Blood router source](main.blood) · [Port research](research/PORTS.md) · [Third-party notices](NOTICE.md)

[MIT license](LICENSE) © 2026 BrokenDecoder and contributors
