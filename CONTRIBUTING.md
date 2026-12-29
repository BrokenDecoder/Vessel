# Contributing to Vessel

Start with the [worked port](PROCESS.md) to understand what a stage must deliver. Work in a disposable checkout for builds and trials. The [Windows package](CONNECT.md) is ready to run. A source clone intentionally omits the standalone Node executable.

## Run the portable checks

Use Node.js 22 or later for the connector and Python 3.10 or later for the inventory. These commands run from the repository root. The installer tests use temporary profiles and projects. No account, model or package manager is needed.

```sh
python -B -X utf8 tests/release.py --source
node --test --test-concurrency=1 tests/connect.test.cjs tests/stdio.test.cjs
python -B -X utf8 tests/guidance_test.py
```

`--source` checks the recorded bytes in an unmodified clone without running a binary. It catches missing, changed or extra package files. If a Windows launcher is present it checks that too. Git preserves exact file bytes because guidance and recorded digests include line endings.

## Pick the right source

| Change | Edit here | How to check it |
| --- | --- | --- |
| Role order or route membership | [workflow.blood](workflow.blood), [main.blood](main.blood) and their Blood tests | Keep [independent expectations](workflows/plans.json) under separate review. Test all targets and an unsupported selection. |
| Handoff structure or order | [Schema](schemas/handoff.schema.json) and [audit.blood](audit.blood) | Test missing, repeated, blocked and complete histories. Keep duplicate roles at distinct positions. |
| A rule or role | Files under `rules`, `skills`, `commands`, `contexts` or `agents` | Check the inputs, procedure, decision and handoff. Remeasure any changed guidance. |
| Installation, MCP or routing to a skill | [Connector sources](connect/README.md) | Test connect, repeat, conflict, disconnect and script/executable parity. |
| Offline guide | [Guide sources](guide/README.md) | Rebuild the page and test it with networking disabled. |

Add a minimal failing case before changing behavior. Keep the original source and comparison fixtures independent for ports. Record excluded behavior. Do not use a production profile or private chat transcript as a fixture.

## Build and test on Windows x64

Install Blood separately. The packaged programs use 0.0.25. The compatibility checks also used 0.0.22. Use the matching standard library store for each compiler. The compiler harness copies only Blood sources to a temporary Unicode path, disables verdict caching and checks both packages.

```powershell
python -B -X utf8 tests/compiler_test.py
python -B -X utf8 tests/pack_test.py
python -B -X utf8 tests/evidence_test.py
python -B -X utf8 tests/trial_log_test.py
python -B -X utf8 tests/audit_matrix.py
```

To test two compiler pins together, append both absolute compiler paths to `tests/compiler_test.py`. To rebuild a changed router in the disposable checkout, run `blood build --dev vessel.main -o bin/vessel.exe`. Review changes to its SHA-256, rerun the [regressions](tests/README.md) and preserve earlier benchmark identities. A rebuild can change the executable digest even for identical source. Refresh only the reviewed router entry in `manifests/files.json` before generating a new guide.

## Regenerate in dependency order

1. If routed Markdown changes, run `python -B -X utf8 tests/measure.py PATH_TO_COUNTER_DIRECTORY` with the reviewed Blood [BPE counter](https://github.com/superintelligenceco/bpe/tree/e23bd2b37fff7445ef4ac1d957269ff422bd5ae7) and `o200k_base.tiktoken`. Compare both input digests with [the recorded versions](research/budget.json). Check the full stage table before accepting measurement changes.
2. Run `node guide/build.mjs` to assemble [guide.html](guide.html) from the Windows router, measured text and role lists. Run `node guide/build.mjs --check` to confirm reproducibility.
3. Use **Node.js 26.13.0 x64 for Windows** for release builds. Run `node connect/build.mjs`, then `node connect/build.mjs --check`. This generates the portable skill, the script and [Vessel.md](Vessel.md). It also refreshes the download inside the offline guide. Both builders use the [same renderer](guide/render.mjs).
4. Build the standalone launcher from the same script with `node --build-sea=connect/windows.json`. The [official checksums](https://nodejs.org/dist/v26.13.0/SHASUMS256.txt) identify the runtime. Include its license when updating Node.
5. Exercise the generated launcher and inspect the diff. Keep all model prompts, local credentials, caches, debug symbols and raw trial logs out of the contribution.

```powershell
$env:VESSEL_TEST_EXE = (Get-Item .\Vessel-Connect.exe).FullName
node --test --test-concurrency=1 tests/connect.test.cjs tests/stdio.test.cjs
Remove-Item Env:VESSEL_TEST_EXE
python -B -X utf8 tests/release.py
```

The final command checks the existing manifest and runs from an extracted temporary archive. If you intentionally changed package files, inspect every difference first, then run `python -B -X utf8 tests/release.py --refresh`. Review the new inventory, including new paths. In a clean copy, create a fresh archive with `python -B -X utf8 tests/release.py --zip ../Vessel-Windows-x64.zip`. The script refuses to overwrite an archive. Compare the printed SHA-256 with the new file. The download branch holds the ZIP and its separate checksum.

## Send a change

Keep changes focused. Include the original failure, supported target and compiler, minimal reproduction, checks run, any failures or skips and how to undo an installation change. For a port, include the upstream revision, licensing decision and at least one input that would expose a wrong result. Redact personal paths and unrelated data. Contributions use the project's [MIT license](LICENSE). Retain applicable [third-party terms](NOTICE.md).
