# Connect Vessel to your assistant

[Overview](README.md) · [Workflow walkthrough](PROCESS.md) · [Test scope](VERIFICATION.md)

## Choose what to change

| Desired scope | One action | What persists |
| --- | --- | --- |
| My account | Double-click `Vessel-Connect.exe` | The detected personal profiles each get one Blood rule, one self-contained skill and an installation record. |
| One repository | Drag the project folder onto the executable | One shared skill plus the supported project instruction files. Review the diff before sharing these with teammates. |
| A particular assistant | Choose **Connect an agent** in [guide.html](guide.html) | The guide prepares a command for the client and scope you select. Run it in a terminal. |
| One session | Attach [Vessel.md](Vessel.md) or copy a stage from the guide | Only the conversation or project knowledge where you put it. No installation is required. |

The [Windows x64 download](https://github.com/BrokenDecoder/Vessel/raw/refs/heads/windows-x64/Vessel-Windows-x64.zip) includes the standalone launcher. Compare the output of `Get-FileHash .\Vessel-Windows-x64.zip -Algorithm SHA256` with the [published checksum](https://raw.githubusercontent.com/BrokenDecoder/Vessel/windows-x64/Vessel-Windows-x64.zip.sha256) before extracting it. The launcher is unsigned. A matching hash checks the bytes and does not establish publisher identity.

### Using Node.js on Windows, Linux or macOS

Use **Node.js 22 or later**. You can run the connector directly without installing packages or a compiler.

- **Source ZIP** — [Download the main branch](https://github.com/BrokenDecoder/Vessel/archive/refs/heads/main.zip), extract it and open a terminal in `Vessel-main`.
- **Git** — Run `git clone --depth 1 https://github.com/BrokenDecoder/Vessel.git`, then `cd Vessel`. This skips the Windows archive branch.

Preview with `node vessel-connect.cjs connect --dry-run`. Run `node vessel-connect.cjs` to connect all detected profiles. From another directory, give Node the full path to the script.

If you open `guide.html` from either source folder on Windows, select **Use Node.js** under **Connect an agent**. Linux and macOS select Node automatically.

## Personal setup

Use these PowerShell examples from the extracted Vessel directory. Omit `--agents` for automatic detection. A comma-separated list narrows the changes. For a shell-independent equivalent, use `node vessel-connect.cjs` in place of `.\Vessel-Connect.exe`.

**Preview** changes for Claude Code and Codex.

```powershell
.\Vessel-Connect.exe connect --dry-run --agents claude,codex
```

**Connect** Claude Code and Codex only.

```powershell
.\Vessel-Connect.exe connect --agents claude,codex
```

**Check** both installations.

```powershell
.\Vessel-Connect.exe status --agents claude,codex
```

**Remove** Vessel from those two profiles when you no longer need it.

```powershell
.\Vessel-Connect.exe disconnect --agents claude,codex
```

Detection looks for a command file in absolute directories on `PATH` and checks the standard Antigravity CLI location. It also recognizes previously installed profiles when a CLI is no longer available. It never invokes a discovered command. If an editor hides its CLI, select the host explicitly. `--agents all` creates all six profiles even for missing clients.

| Host ID | Rule under your home directory | Skill directory |
| --- | --- | --- |
| [codex](https://developers.openai.com/codex/guides/agents-md/) | `.codex/AGENTS.md` or a nonempty `AGENTS.override.md` in that directory | `.codex/skills/blood-vessel` |
| [claude](https://code.claude.com/docs/en/memory) | `.claude/rules/vessel.md` | `.claude/skills/vessel` |
| [opencode](https://opencode.ai/docs/rules/) | `.config/opencode/AGENTS.md` | `.config/opencode/skills/vessel` |
| [gemini](https://geminicli.com/docs/cli/gemini-md/) | `.gemini/GEMINI.md` | `.gemini/skills/vessel` |
| [copilot](https://docs.github.com/en/copilot) | `.copilot/copilot-instructions.md` | `.copilot/skills/vessel` |
| [antigravity](https://antigravity.google/docs/rules) | `.gemini/config/rules/vessel.md` with `always_on` | `.gemini/config/skills/vessel` |

Vessel respects `CODEX_HOME`, `CLAUDE_CONFIG_DIR`, `XDG_CONFIG_HOME` for OpenCode and `COPILOT_HOME`. Set overrides to absolute paths. Use `--home DIR` with an existing disposable folder to try the standard layout without touching your real profile. This ignores those overrides. A custom home and a project cannot be selected together.

## Project setup

From the Vessel folder, pass the path to an existing project. From the project root, use the full path to Vessel and `--project .`.

**Preview** the project rules for Cursor and Claude Code.

```sh
node vessel-connect.cjs connect --project "../my project" --agents cursor,claude --dry-run
```

**Connect** both clients to the project.

```sh
node vessel-connect.cjs connect --project "../my project" --agents cursor,claude
```

**Check** the project installation.

```sh
node vessel-connect.cjs status --project "../my project"
```

**Remove** the Cursor setup while keeping Claude Code connected.

```sh
node vessel-connect.cjs disconnect --project "../my project" --agents cursor
```

A new project defaults to all supported formats. Reconnecting an existing project without a host list keeps its existing selection. Adding a host preserves earlier hosts. Dropping a folder onto the launcher selects all formats. Only disconnecting the final host removes the shared skill in `.agents/skills/vessel/`.

| Project selection | Instruction file |
| --- | --- |
| `agents`, `codex`, `opencode`, `kiro`, `windsurf`, `antigravity` | `AGENTS.md`. Codex uses a nonempty `AGENTS.override.md` when present. |
| `claude` | `CLAUDE.md` |
| `gemini` | `GEMINI.md` |
| `copilot` | `.github/copilot-instructions.md` |
| `cursor` | `.cursor/rules/vessel.mdc` |
| `cline` | `.clinerules/vessel.md` |
| `roo` | `.roo/rules/vessel.md` |

Several clients read the same files. Selecting one controls which files Vessel writes. Any other client that reads those files may also see the rule. OpenCode can prefer a new `AGENTS.md` over a previous `CLAUDE.md` fallback. Review the preview and preserve any common guidance.

## Share a setup through Git

After connecting a project, review the diff and include the selected instruction files **and** the complete `.agents/skills/vessel/` directory in the same commit. Include `vessel.install.json` so teammates can check, update or remove the setup. Personal profiles stay outside the repository.

A teammate can open a fresh session in the clone without running the installer. To check a clone from its root, run the connector with `status --project .`. Git can convert whole files between LF and CRLF during checkout. The connector accepts that conversion for generated project files and leaves those files untouched. If a check reports an edit, review the diff before updating.

## Check the connection

Start a fresh chat and ask **“For a Blood port to Windows, show the ordered roles and identify the first evidence I should collect. Do not edit anything.”** A useful answer starts by pinning the source, checking license terms and collecting input/output pairs. A full Windows port has six stages and includes a Windows porter. Ask which instructions and skill the client loaded if you need to verify discovery.

`status --json` reports the selected clients, rule paths, proposed file changes and any notes. Exit code 0 means the managed files match. Code 2 means missing or outdated. Code 1 means an error or a conflict. This checks installation on disk. Only the client can confirm its active context.

- **No supported CLI detected** — Choose an ID directly, use project setup, or attach the Markdown file.
- **Installed but absent in chat** — Restart the client. Check its active profile, workspace trust, instruction budget and any higher-priority overrides. Ask it to open `SKILL.md` in the listed directory. The personal Codex skill is named `blood-vessel`.
- **Existing or edited file preserved** — Save your changes separately, inspect `vessel.install.json` inside the skill and compare the named file with the installed version. Resolve the conflict before trying again. The installer refuses an unknown file at a managed path.
- **Upgrade or remove** — Preview the same scope with `connect --dry-run` or `disconnect --dry-run`. Reconnect with the new version to refresh unchanged managed content. Disconnect with the same profile settings to remove the marked section and managed files. Unrelated content stays in place. Empty parent folders can remain.

## MCP and plain text

Run `node vessel-connect.cjs mcp-config` or `.\Vessel-Connect.exe mcp-config`. Merge only the `vessel` entry into a client that accepts `mcpServers` JSON. For other clients, use the printed command and argument array in their stdio settings. Keep the executable or script at that path. Restart the client. This is optional and independent of the installation above.

| Interface | Request | Response |
| --- | --- | --- |
| `vessel_plan` | `{"workflow":"port","target":"windows"}` | Ordered roles and scope |
| `vessel_guide` | `{"workflow":"port","target":"windows","stage":4}` | Windows porter guidance. Omit `stage` for the full workflow. |
| `vessel` prompt | Workflow and target as strings, optional stage as a string | The same selected guidance |
| `vessel://blood/guide` resource | Read with an MCP resource client | The complete [Markdown attachment](Vessel.md) |

The local server reads newline-delimited JSON-RPC on standard input. It accepts no filesystem path or command tool. The host decides whether to use it. Remove its client configuration separately when retiring the server.

For an assistant with only a text box, run `node vessel-connect.cjs prompt port windows 4` and paste the output. Change the workflow, target or stage as needed.

For the complete attachment, open [guide.html](guide.html) from disk, choose **Connect an agent** → **Chat or custom instructions** and click **Save Vessel.md**. Upload it to the conversation and ask the assistant to use Vessel for Blood. An attachment applies only where the client keeps it.
