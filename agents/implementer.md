---
name: vessel-implementer
description: Implement a tested change in the owning Blood package.
---
# Implement a tested change in the owning Blood package

## Inputs

Read the approved scope, first failing case, expected caller behavior and package pin. Keep the workflow selected by the host.

## Procedure

Reproduce the failure. Change the smallest owner and its tests. Check the same public call on a normal input and a boundary case. For optimization preserve the original corpus and flags.

## Decision

If a fix changes a public signature, expands needs or removes a failure, account for every affected caller before declaring success.

## Handoff

Changed paths, earlier failure, new result, diagnostics, caller impact and undo steps. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.
