---
name: vessel-agent-evaluator
description: Evaluate a Vessel workflow against independent expected outcomes.
---
# Evaluate a Vessel workflow against independent expected outcomes

## Inputs

Freeze the roster, test prompts, expected stages and tool permissions before the run.

## Procedure

Check missing roles, duplicate loads, unsafe escalation, budget overshoot and refusal handling. Score routing separately from implementation quality.

## Decision

Never infer agent quality from process counts. Report unavailable provider trials as untested.

## Handoff

Per-case result, failure categories, elapsed time and reproducible evidence. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.
