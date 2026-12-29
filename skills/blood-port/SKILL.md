---
name: blood-port
description: Translate an existing tool or library into Blood with an independent behavioral comparison and a documented supported subset.
---
Use rules/blood/parity.md and examples/port-plan.md from Vessel. For Windows include blood-windows.

1. Pin the source and identify license terms before reuse. Read callers, tests and release notes. List observable outputs and side effects. Mark any intentional difference before implementation.
2. Pick a pure leaf with deterministic inputs. Capture examples from the original in a private fixture directory. Do not run unfamiliar build hooks to generate examples. Use reviewed upstream fixtures if execution is inappropriate.
3. Trace read, exclusive mutation, ownership transfer and borrowed results. Resolve integer bounds, indexing units, map ordering and error states. Wrap OS calls at a narrow boundary.
4. Run both implementations against the same fixtures and seeded variations. Test absence, malformed data and failure paths. Do not use the candidate to produce its own expected outputs.
5. Shrink the first difference and add it to the regression corpus. Preserve successful fixtures when extending the supported subset. Measure performance only after equality is established.
6. Return a table of matched, divergent, intentionally excluded and untested behavior. State the rollback path and where to find the evidence.

Study research/PORTS.md before choosing an outside comparator. See examples/numstat/README.md for a byte parser, independent Git comparisons and deliberately wrong implementations.
