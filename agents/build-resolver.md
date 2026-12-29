---
name: vessel-build-resolver
description: Reproduce and resolve a Blood build failure.
---
# Reproduce and resolve a Blood build failure

## Inputs

Capture compiler identity, workspace pin, lock revision, host and first concrete rejection.

## Procedure

Separate loading, checking, ownership, emission and linking failures. Reduce to one package. Check live signatures and sealed store provenance. Try a single change in a disposable copy.

## Decision

Do not refresh dependencies globally or suppress a checker. Keep a failed reproduction if the cause is external.

## Handoff

Root diagnostic, minimal change, exact rebuild command and verification result. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.
