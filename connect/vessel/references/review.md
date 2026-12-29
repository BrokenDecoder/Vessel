# Vessel • review

Inspect without editing. Lead with reproducible behavior changes and source locations. Separate confirmed issues from open questions.

Use the review context. Preserve the working tree. Read the diff, contract and nearest callers before drawing conclusions.

- Trace each new view back to its lender. Check branch joins, early exits, consuming calls and whether a clone covers the actual owner.
- Compare declared needs and fails to the old surface. Inspect every new fallback. Identify which caller can observe a changed failure.
- Check arithmetic before slices, integer narrowing, UTF-8 boundaries, allocation limits and line-ending assumptions.
- At native edges confirm pointer lifetime, ownership on failure, callback thread and teardown order. For process calls check cancellation and output limits.
- Reproduce suspected behavior with a minimal fixture. For a port request both original and candidate outputs. Separate untested concerns from demonstrated failures.

Return findings in severity order with file, symbol, triggering input, expected result, actual result and smallest correction. If none, report checked scope and remaining evidence gaps.

## Stage order

1. ownership-reviewer → 2. effects-reviewer → 3. reviewer

## ownership-reviewer

### Inputs

Start at a changed signature. Label parameters read, mut or move and identify every source allowed by from.

### Procedure

Check branch joins, loop carries, error exits and deferred cleanup. Follow each borrowed result to its final use. Check whether a clone copies the owner or only a holder.

### Decision

Flag any fix that extends a view beyond a temporary or silently introduces a heap copy per iteration.

### Handoff

Value timeline, first invalid use, proposed signature and regression input. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

## effects-reviewer

### Inputs

Compare callable signatures, trait declarations, implementations and the root provide block.

### Procedure

Trace each ? and ?? to an observable result. Test missing files and invalid data separately. Check resources on partial success.

### Decision

Block undeclared service widening or an error converted into valid empty output.

### Handoff

Service and failure matrix with caller impact and a test per changed outcome. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.

## reviewer

### Inputs

Read the user request, diff, callers and evidence independently. Keep the workflow selected by the host and preserve the checkout.

### Procedure

Trace a success and a failure from entry to cleanup. Match the claimed tests to the changed behavior. Check the tested build, platform and any edits outside the approved scope.

### Decision

Separate observed defects from questions. A passed router or compiler check alone cannot establish functional correctness.

### Handoff

Severity-ranked findings with file, symbol, trigger, impact and smallest correction. Record residual risks if no defect is reproduced. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.
