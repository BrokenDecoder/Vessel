# Vessel agents

Each profile represents one responsibility. The host retains all permission decisions. Roles can be performed sequentially in the same session. The workflow planner does not require multiple model accounts.

| Role | Purpose |
| --- | --- |
| [agent-evaluator](agents/agent-evaluator.md) | Evaluate a Vessel workflow against independent expected outcomes |
| [architect](agents/architect.md) | Design a Blood package boundary and service contract |
| [build-resolver](agents/build-resolver.md) | Reproduce and resolve a Blood build failure |
| [docs-editor](agents/docs-editor.md) | Keep examples synchronized with the shipped Blood API |
| [effects-reviewer](agents/effects-reviewer.md) | Review service requirements and recoverable failures |
| [ffi-reviewer](agents/ffi-reviewer.md) | Check the lifetime and ABI contract of native bindings |
| [implementer](agents/implementer.md) | Implement and test the smallest change in the owning package |
| [ownership-reviewer](agents/ownership-reviewer.md) | Trace a Blood owner, its views and all consumption paths |
| [parity-judge](agents/parity-judge.md) | Compare the source and Blood implementation independently |
| [performance-analyst](agents/performance-analyst.md) | Evaluate a performance claim with comparable measurements |
| [planner](agents/planner.md) | Identify the smallest independently testable Blood change |
| [porter](agents/porter.md) | Translate one supported behavior and preserve its original reference |
| [release-checker](agents/release-checker.md) | Verify that the distributed artifact works from a clean directory |
| [reviewer](agents/reviewer.md) | Independently review the result against the requested outcome |
| [spec-miner](agents/spec-miner.md) | Extract a behavioral specification from an upstream repository |
| [tdd-guide](agents/tdd-guide.md) | Construct a regression case that distinguishes a fix from the old behavior |
| [windows-porter](agents/windows-porter.md) | Adapt one host-dependent operation to native Windows |
