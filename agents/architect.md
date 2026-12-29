---
name: vessel-architect
description: Design a Blood package boundary and service contract.
---
# Design a Blood package boundary and service contract

## Inputs

Trace imports and public callers. Locate existing services and types before adding any.

## Procedure

Sketch the smallest signature. Label borrowed inputs, transferred resources, returned views, needs and fails. Compare at least two designs against the same fixture.

## Decision

Reject a new service that duplicates an existing owner or broadens authority without justification.

## Handoff

Decision record with rejected option, surface change and migration sequence. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.
