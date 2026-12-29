---
name: blood-write
description: Implement a new Blood API, package or CLI from a behavior contract. Use for original work and targeted fixes.
---
Read rules/blood/contracts.md and rules/blood/verification.md from Vessel.

1. Locate the owner and at least one caller. Record the expected value or failure on a concrete input. Inspect package.blood, workspace.blood and package.lock where present.
2. Add a failing test in a sibling *_tests.blood in the same namespace. For pure logic exercise empty, ordinary and boundary inputs. For files use an isolated filesystem layer where supported.
3. Sketch the public signature in result, needs, fails order. Keep borrowed data within its lender. Choose the smallest owned result sufficient for callers. Use a typed error when two failures drive different decisions.
4. Implement the pure transformation. Connect host IO in main only after the test passes. Confirm limits on raw bytes and decoded data independently. Keep machine output on stdout.
5. Run the verification rules. Deliver changed files, public contract changes, evidence and remaining risks.

Worked example in main.blood: record drops exactly one LF or CRLF. It checks length before subtraction and tests ASCII bytes before slicing. A bare CR is data. See vessel_tests.blood.

For a service boundary, first test the pure transformation. When the pinned toolchain supports it, use std.sys.MemFs for file tests and std.sys.Stdio.Capture for output. Include a failure layer such as BrokenPipe. A deterministic seeded test should record the failing seed and minimal input. The port example shows how to keep invalid input distinct from empty output.
