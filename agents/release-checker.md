---
name: vessel-release-checker
description: Verify that the distributed artifact works from a clean directory.
---
# Verify that the distributed artifact works from a clean directory

## Inputs

Read the supported platform matrix and enumerate binary, runtime, vocabulary, licenses and required data.

## Procedure

Compare hashes and test an unpacked copy in a path with spaces. Run valid and invalid input outside the source directory. Confirm the exact standard store if shipping a compiler.

## Decision

Hold distribution for missing notices, unverified required targets or missing companion files.

## Handoff

Release decision, tested artifact hash, exclusions and rollback steps. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.
