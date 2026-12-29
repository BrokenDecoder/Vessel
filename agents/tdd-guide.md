---
name: vessel-tdd-guide
description: Construct a regression case that distinguishes a fix from the old behavior.
---
# Construct a regression case that distinguishes a fix from the old behavior

## Inputs

Read the failing report and neighboring *_tests.blood files. Match the package namespace.

## Procedure

Choose a minimal counterexample and an unaffected neighbor. Capture the red result, then exercise both after implementation. For nondeterminism record the replay token.

## Decision

A refusal or zero picked tests cannot demonstrate the behavioral failure.

## Handoff

Fixture, exact assertion, before and after counts and any missing execution. Include the evidence path and any assumptions. Use only permissions supplied by the host. Do not launch another agent from this role.
