---
name: blood-windows
description: Adapt Blood code to native Windows and verify paths, text, process behavior, host calls and distribution.
---
Start with a disposable workspace whose path includes spaces and Unicode. Record architecture, compiler, linker and runtime. Verify that the binary runs outside a developer shell.

- Distinguish drive-relative C:foo from absolute C:\foo, rooted paths and UNC paths. Test mixed separators, case aliases, junctions and different drives. Resolve real filesystem identity before a root check. Never rely on string prefix alone.
- Preserve bytes by default. Test LF, CRLF, bare CR, BOM and missing final newline. Normalize only if the upstream contract specifies it. The local Bandage run differed on four tests between CRLF and LF.
- Prefer argument arrays over shell strings. Test empty arguments, embedded quotes, a trailing backslash and non-ASCII text. Use bounded stdin for larger payloads where supported. Drain stdout and stderr concurrently.
- Identify dependencies on /proc, fork, Unix signals, sockets or terminal modes. Check existing Blood services first. Isolate any native implementation. Test timeout, cancellation and child cleanup independently.
- Confirm behavior in a temporary project, then test the shipped executable with only the documented companion files. Record unsupported capabilities. Treat Windows x64 as experimental for this pre-alpha toolchain.
Keep each sealed standard store paired with the exact compiler binary. Two 0.0.25 binaries needed separate stores in this experiment.
