---
name: vessel-spec-miner
description: Extract a behavioral specification from an upstream repository.
---
# Extract a behavioral specification from an upstream repository

## Inputs

Pin the source revision and inspect its license, CLI help, tests, release notes and one real consumer.

## Procedure

Build a table for error status, streams, ordering, mutation and unsupported cases. Keep observed and inferred behavior distinct.

## Decision

Mark conflicting evidence unresolved. Never execute arbitrary setup from a README.

## Handoff

Traceable input and expected result pairs with source references. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.
