# Blood port research

Necronomicon remote searches returned 231 matches for port, 55 for rust, 111 for windows, 47 for parser and 304 for cli. The adjacent text captures retain the first twelve of each. Results overlap and include TCP utilities. I checked the upstream README at each [recorded revision](sources.txt). The projects below were not executed.

| Source | Documented approach | Vessel decision |
| --- | --- | --- |
| [paint2blood](https://github.com/haalp/paint2blood) | Observed types, typed stubs and JSON glue | Test unobserved types and empty containers before committing to a signature. |
| [blood-port](https://github.com/Charled1/blood-port) | JSON lines runners for JVM, Rust and Node. Describes Windows x64 in Git Bash | Maintain an independent reference. Check native Windows separately and review MPL terms before reuse. |
| [blood-anything](https://github.com/nazeeh111/blood-anything) | Shadow mode, replay and reduced pixel regression | Compare pure operations only. Preserve the smallest mismatch. |
| [wcwidth-port-blood](https://github.com/Angroys/wcwidth-port-blood) | Reports Linux and Apple silicon, no Windows testing | Test terminal cells independently from bytes and graphemes. |
| [php-parser-in-blood](https://github.com/TomasVotruba/php-parser-in-blood) | PHP version fixtures with Go dumps and errors, different optimization profiles | Compare both AST and diagnostics. Match optimization profiles before speed claims. |

Local Windows experiments in the Desktop tools workspace showed Bandage 190/194 with CRLF versus 194/194 with LF, Dora lock and path changes, and UQ plain 183/183 on 0.0.22. Report these as different compatibility decisions.

A repeat on 29 December 2026 found 235 port, 58 rust, 120 windows, 47 parser and 319 cli matches. The original captures remain intact so the recorded decisions can be traced to their search results. Neither set of counts measures Windows compatibility.

## Repeat the survey

The five search snapshots are [port](port.txt), [rust](rust.txt), [Windows](windows.txt), [parser](parser.txt) and [CLI](cli.txt). They record discovery results from December 2026. Repository metadata and rankings can change. Review any candidate at a specific revision before reusing it.

With a separately installed Necronomicon CLI and network access, run `python research/catalog.py ../new-vessel-survey` from the repository root. Pass `--client` with a path if the CLI is outside PATH. This optional research command sends five fixed queries to the remote catalog. It writes to a new folder outside Vessel and never executes a search result. Ordinary setup and tests work offline.

## Primary language evidence

Blood checkout bf0e261054f0549f073b7624bc1f63748a967eea. Vessel compiled with 0.0.25 (#02fef4fd). [Style](https://github.com/anomalyco/blood/blob/bf0e261054f0549f073b7624bc1f63748a967eea/docs/style.md) distinguishes shipped behavior from targets. [Invariants](https://github.com/anomalyco/blood/blob/bf0e261054f0549f073b7624bc1f63748a967eea/docs/invariants.md) assign owners.

- [Ownership](https://github.com/anomalyco/blood/blob/bf0e261054f0549f073b7624bc1f63748a967eea/docs/guide/ownership.md) and [bytes](https://github.com/anomalyco/blood/blob/bf0e261054f0549f073b7624bc1f63748a967eea/docs/guide/bytes.md) explain lender lifetime. The compiler rejected .to_owned() on an already owned substring in record. Returning that slice directly passed.
- [Effects](https://github.com/anomalyco/blood/blob/bf0e261054f0549f073b7624bc1f63748a967eea/docs/guide/effects.md) separates services and errors. Vessel needs Stdio at the entry point. The transformation and route selection have no host dependencies.
- [Testing](https://github.com/anomalyco/blood/blob/bf0e261054f0549f073b7624bc1f63748a967eea/docs/guide/testing.md), [packages](https://github.com/anomalyco/blood/blob/bf0e261054f0549f073b7624bc1f63748a967eea/docs/guide/packages.md) and [release packaging](https://github.com/anomalyco/blood/blob/bf0e261054f0549f073b7624bc1f63748a967eea/docs/releasing.md) explain toolchain verification. The custom analyzer rejected an installed standard store from another binary. Sealing 387 sources with the custom binary restored check and LSP diagnostics.
- [FFI](https://github.com/anomalyco/blood/blob/bf0e261054f0549f073b7624bc1f63748a967eea/docs/guide/ffi.md), [defaults](https://github.com/anomalyco/blood/blob/bf0e261054f0549f073b7624bc1f63748a967eea/docs/blood-defaults.md) and [performance](https://github.com/anomalyco/blood/blob/bf0e261054f0549f073b7624bc1f63748a967eea/docs/guide/perf.md) inform the boundary and measurement rules.
- [ECC comparison](IMPROVEMENTS.md) explains selective context. [Agent Skills](https://agentskills.io/specification) informed file layout.
