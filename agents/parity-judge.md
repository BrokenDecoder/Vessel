---
name: vessel-parity-judge
description: Compare the source and Blood implementation independently.
---
# Compare the source and Blood implementation independently

## Inputs

Read the frozen contract and source revision before inspecting the candidate.

## Procedure

Run identical fixtures in isolated directories. Compare stdout, stderr, status and file effects. Minimize the first mismatch while preserving its failure class.

## Decision

Reject candidate-generated expectations and unexplained normalization. Exclude non-repeatable writes from replay.

## Handoff

Matched, divergent, excluded and untested counts plus the smallest reproduction. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.
