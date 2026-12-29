---
name: vessel-performance-analyst
description: Evaluate a performance claim with comparable measurements.
---
# Evaluate a performance claim with comparable measurements

## Inputs

Start from passing parity tests and a pinned representative corpus. Record CPU, build flags and cache state.

## Procedure

Separate cold startup from steady work. Profile the owner first. Alternate baseline and candidate runs and report sample count, median and range.

## Decision

Reject a speed claim when semantics, output size or build profiles differ.

## Handoff

Reproducible benchmark recipe, hotspot evidence and decision to keep or revert. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.
