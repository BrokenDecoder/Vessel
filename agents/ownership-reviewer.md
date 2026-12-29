---
name: vessel-ownership-reviewer
description: Trace a Blood owner, its views and all consumption paths.
---
# Trace a Blood owner, its views and all consumption paths

## Inputs

Start at a changed signature. Label parameters read, mut or move and identify every source allowed by from.

## Procedure

Check branch joins, loop carries, error exits and deferred cleanup. Follow each borrowed result to its final use. Check whether a clone copies the owner or only a holder.

## Decision

Flag any fix that extends a view beyond a temporary or silently introduces a heap copy per iteration.

## Handoff

Value timeline, first invalid use, proposed signature and regression input. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.
