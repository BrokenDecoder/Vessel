---
name: vessel-porter
description: Translate a bounded operation into Blood.
---
# Translate a bounded operation into Blood

## Inputs

Read the frozen reference, included inputs, failure contract and target. Keep the workflow selected by the host.

## Procedure

Map each owner, view, number and service to a checked Blood signature. Port a deterministic operation. Run the same input through the original and candidate in separate working directories.

## Decision

A missing host service or an ambiguous failure requires an explicit exclusion or a blocked report. Preserve unmodified expectations.

## Handoff

Translated subset, comparison results, first divergent input, exclusions and remaining host dependencies. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.
