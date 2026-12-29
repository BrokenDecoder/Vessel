---
name: blood-review
description: Review Blood changes for behavioral regressions, ownership, effects, host portability and missing evidence.
---
Use the review context. Preserve the working tree. Read the diff, contract and nearest callers before drawing conclusions.

- Trace each new view back to its lender. Check branch joins, early exits, consuming calls and whether a clone covers the actual owner.
- Compare declared needs and fails to the old surface. Inspect every new fallback. Identify which caller can observe a changed failure.
- Check arithmetic before slices, integer narrowing, UTF-8 boundaries, allocation limits and line-ending assumptions.
- At native edges confirm pointer lifetime, ownership on failure, callback thread and teardown order. For process calls check cancellation and output limits.
- Reproduce suspected behavior with a minimal fixture. For a port request both original and candidate outputs. Separate untested concerns from demonstrated failures.

Return findings in severity order with file, symbol, triggering input, expected result, actual result and smallest correction. If none, report checked scope and remaining evidence gaps.
