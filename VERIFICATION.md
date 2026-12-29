# Windows verification

Local checks ran on Windows x64. The included development binaries use Blood 0.0.25. The compatibility run used Blood 0.0.22. Linux and macOS are supported as planning targets. The native Blood builds have only been exercised on Windows.

## Executed checks

| Check | Result | Record |
| --- | --- | --- |
| Clean source builds | Both compiler pins passed check, lint, 9 router tests and 4 parser tests each. Test verdict caching was disabled. Each fresh executable handled a known request. | [Compiler output](tests/compilers.txt) |
| CLI regression | Each compiler matched the same 1,000 distinct inputs. 700 text cases, 200 invalid selections and 100 valid context requests spanning all 24 workflow and target combinations. | [Requests by digest](tests/results.jsonl), [0.0.25](tests/summary.txt), [0.0.22](tests/pin-022/summary.txt) |
| Ordered history | Each build matched 1,431 expected results including 1,140 invalid histories. | [0.0.25](tests/audit-results.json), [0.0.22](tests/pin-022/audit-results.json) |
| Pack and examples | Ten pack checks, four guidance checks and four evidence checks passed. The schema accepted nine example records and rejected four malformed records. | [Pack output](tests/pack-results.txt), [evidence tests](tests/evidence_test.py), [schema check](tests/schema_test.py) |
| Git change parser | Each build matched 8 Git cases plus 605 valid and 395 rejected byte streams. All five intentional defects were caught on each compiler. | [Worked comparison](examples/numstat/README.md) |
| Offline guide | Chromium, Firefox and WebKit each matched all 97 hashes with zero network requests. Checked five stage widths, seven setup widths, keyboard actions, clipboard fallback, script and executable commands, MCP JSON and the downloaded Markdown bytes. | [Browser checks](guide/README.md), [stage digests](research/stages.csv) |
| Connector | 23 distinct cases. The script and Windows launcher each passed 22 applicable checks. Write failure simulation is script-only and drag-and-drop is executable-only. | [Installation](tests/connect.test.cjs), [stdio](tests/stdio.test.cjs) |
| Clean release | A temporary extraction ran the router, two histories and Git parser. The launcher ran alone with no Node or Blood on PATH. Preview, connect, repeat, status, prompt, license and removal checks passed. A deliberately missing role was detected. | [Release check](tests/release.py) |

## Regression coverage

A review found that the earlier 1,000-request generator used a fixed divisor of three when selecting a workflow. Its 100 valid context requests exercised nine workflow and platform pairs. The corrected [generator](tests/verify.py) cycles over all eight workflows. It now requires all 24 pairs independently for valid requests, invalid workflow names and invalid targets. Each [valid request](tests/results.jsonl) records its workflow and platform. The [coverage check](tests/guidance_test.py) reconstructs the requests, compares their digests and checks that the log matches both compiler reports.

## Connector scope

The script passed all 22 applicable connector and MCP cases on both Windows Node 22.24.0 and 26.13.0. See the [continuous integration runs](https://github.com/BrokenDecoder/Vessel/actions) for results by commit and operating system.

The original connector rejected generated project files after Git converted line endings on checkout. The updated script and Windows launcher read existing installations in fresh clones with `core.autocrlf` set to `true`, `input` and `false`. Both reported ready. A repeat connection left the working tree clean in all three clones. Removal restored the two original instruction files, including one with no trailing newline. The [regression tests](tests/connect.test.cjs) also check changed text, a partial line-ending conversion and stricter checks on personal profiles.

The Windows launcher uses the official Node 26.13.0 x64 runtime. A second build from the same script in another folder returned the same SHA-256. The release harness checks the bundled runtime license and the Markdown prompt byte for byte. The script and launcher use identical inputs for 24 full workflow selections and 97 individual stage selections.

The six personal layouts and twelve project selections were exercised in disposable directories. The latter include a generic AGENTS.md option. Several selections share an instruction file. Local startup checks found the Vessel rule and skill in Codex, Claude Code and OpenCode. Antigravity was checked on disk against its published rule and skill locations. The other clients were tested as file layouts. These checks do not establish that a particular model will follow the instructions.

Guide checks used Playwright Core 1.66.1 and axe-core 4.14.1 on Windows. Automated scans reported no violations for the selected WCAG A and AA rules on the default page and setup dialog. These limited scans cannot certify accessibility. Browser testing found extra line breaks when selecting mixed CRLF and LF text in Firefox. The fallback now normalizes line endings before manual copying.

On a local file URL, Chromium opened the neighboring Markdown file in place of the guide. Checking the link target alone missed the problem. The page now serves its embedded copy through a browser object URL. All three browser engines saved the exact [Vessel.md](Vessel.md) bytes with the dialog still open. A separate 375-pixel Chromium touch simulation returned to Windows port stage 4 after saving.

Two packaging attempts timed out outside the hour-long trials. One exceeded the five-second limit on the extracted router. The next passed the router checks and exceeded the 15-second limit during six-profile setup. The cause is unresolved. Each fresh packaging run retains those limits and extracts the archive to a new temporary folder.

## Hour-long trials

The harness starts a fresh process for each request from a Unicode temporary working directory. It checks expected JSON, exit status and stderr, applies a five-second timeout and checks the executable hash after each cycle. Each cycle has 24 plans, four invalid selections and four Unicode record cases. Trials finish the current cycle after reaching 3,600 seconds. P95 is elapsed time per attempt including launch, input preparation and any failures.

| Start UTC | Build | Seconds | Cycles | Passed | Failed | P95 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 2026-12-28 20:56:26 | Original | 3613.163 | 220 | 7,036 | 4 | 123.42 |
| 2026-12-28 21:18:16 | Updated | 3605.161 | 220 | 7,036 | 4 | 120.40 |
| 2026-12-29 02:54:19 | Updated, solo | 3610.219 | 224 | 7,168 | 0 | 94.05 |

The first two runs overlapped. All eight failures were process timeouts. Their estimated end times paired within one second across builds on different inputs. Shared host delay is plausible. The logs cannot establish the cause. All eight exact requests subsequently passed 25 times each under the original timeout. The table retains the original failures. The final trial ran the updated executable without a competing Vessel trial. All 7,168 requests passed in 224 complete cycles. This one clean hour does not guarantee future reliability.

See [trial receipts](tests/trial-results.json) and [replay receipts](tests/replay.json). Raw events stay in `tests/trials` on the test machine, outside Git and the ZIP. The [log checker](tests/check_trials.py) validates identity, elapsed time, complete cycles, ordering, result counts, replay input digests and executable hashes. [Nine tests](tests/trial_log_test.py) cover the log checker. Their temporary fixtures do not contribute to the table.

## Reproduce

Use a disposable Windows package. From a Git clone follow the [build steps](CONTRIBUTING.md) first or add `--source` to the release check for a non-executing inventory check. Python 3.10 or newer runs the independent harnesses. Install Blood separately for compiler checks. Pass paths to both compilers after compiler_test.py to test both versions. The optional schema check requires jsonschema 4.25.1. Run the release check before modifying any files.

    python -B -X utf8 tests/release.py
    python -B -X utf8 tests/compiler_test.py
    python -B -X utf8 tests/pack_test.py
    python -B -X utf8 tests/guidance_test.py
    python -B -X utf8 tests/evidence_test.py
    python -B -X utf8 tests/trial_log_test.py
    python -B -X utf8 tests/verify.py
    python -B -X utf8 tests/audit_matrix.py

To repeat the full hour, keep the executable, plans and role files unchanged until the new trial completes.

    python -B -X utf8 tests/trial.py
    python -B -X utf8 tests/check_trials.py

The checks measure local software behavior. They cannot certify model answers, live provider compatibility or arbitrary ports. The [pilot design](research/IMPROVEMENTS.md) defines how to measure those outcomes separately.
