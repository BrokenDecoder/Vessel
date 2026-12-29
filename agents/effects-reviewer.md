---
name: vessel-effects-reviewer
description: Review service requirements and recoverable failures.
---
# Review service requirements and recoverable failures

## Inputs

Compare callable signatures, trait declarations, implementations and the root provide block.

## Procedure

Trace each ? and ?? to an observable result. Test missing files and invalid data separately. Check resources on partial success.

## Decision

Block undeclared service widening or an error converted into valid empty output.

## Handoff

Service and failure matrix with caller impact and a test per changed outcome. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.
