# Connector internals

[User setup](../CONNECT.md) · [Build order](../CONTRIBUTING.md) · [Verification](../VERIFICATION.md)

The portable connector uses only Node built-ins. It includes the skill and its references, so it can be copied outside the source tree. The Windows executable embeds the same script and the runtime license. The personal and project installs copy the guidance they need. Only an MCP configuration continues to depend on the launcher path.

| Source | Responsibility |
| --- | --- |
| [rule.md](rule.md) | Short startup instructions. The installer fills in the location of the skill. |
| [start.md](start.md) | Skill metadata, workflow selection and handoff guidance. |
| [build.mjs](build.mjs) | Check all 97 stage texts, collect the 17 roles, resolve links for the portable version, then generate the script and Markdown. |
| [install.cjs](install.cjs) | Detect clients, plan a set of edits, check existing content and apply or roll back changes. |
| [mcp.cjs](mcp.cjs) | Render a task or standalone prompt and answer read-only stdio MCP requests. |
| [main.cjs](main.cjs) | Parse commands, print configuration and support Windows folder drop. |
| [windows.json](windows.json) | Node single-executable build configuration. |

## Managed files

For shared instruction files the installer marks its own block and records the original separator and whether the file already existed. It recognizes an existing UTF-8 byte order mark, line endings and text added outside the block. Dedicated rules and skills have SHA-256 entries in `vessel.install.json`. The record tracks project clients so one client can disconnect while the others keep their common rule.

The installer prepares all hosts before the first write. It rejects conflicting content, linked destination files, linked instruction parents and unexpected installation records. It stages each new file beside its destination and checks it after writing. On failure it attempts to restore changes in reverse order. This cannot guarantee recovery across a power loss or a concurrent writer. Use a trusted local folder, review the preview and avoid simultaneous configuration edits.

For generated files in a shared project, the installer checks the recorded digest against the exact bytes first. If they differ, it also tries a uniform LF to CRLF conversion or its reverse. Reconnecting preserves the checked-out bytes. Mixed endings, changes to the text and personal skill files still require an exact match with the recorded version.

## Development

Run the [filesystem tests](../tests/connect.test.cjs) and [protocol tests](../tests/stdio.test.cjs) against the script and Windows executable. The script-only test injects a write failure. The executable-only test exercises drag-and-drop and the embedded license. The generated files under [vessel](vessel/SKILL.md) follow the Agent Skills layout. Edit their source material and rebuild.
