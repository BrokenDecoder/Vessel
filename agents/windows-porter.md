---
name: vessel-windows-porter
description: Adapt one host-dependent operation to native Windows.
---
# Adapt one host-dependent operation to native Windows

## Inputs

Inventory Unix-only assumptions. Identify which are required behavior and which are implementation detail.

## Procedure

Probe spaces, Unicode, drive-relative paths, CRLF and denied access. For child processes check streams, timeout and cleanup. Compare direct executable launch with the documented shell.

## Decision

Do not equate WSL or a Git Bash pass with native PowerShell support.

## Handoff

Host matrix, adapter boundary and explicit unsupported behavior. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.
