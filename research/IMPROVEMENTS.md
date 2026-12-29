# Selective guidance and host integration

## What the local experiments established

Vessel supplies a single stage, shows the text it selected and checks an ordered history against the plan. The host controls provider delivery and permission decisions. For an initial pilot, offer **review** or **evaluate** with a visible context preview and a single session.

| Finding | Change made and how to check it |
| --- | --- |
| Eight plans had only three context routes. Shared roles could also redirect the task into a different workflow. | The Blood [stage selector](../workflow.blood) drives both plan and route membership. [Independent role lists](../workflows/plans.json) catch drift. The [guide](../guide.html) pairs each role with the original context. |
| A valid role name could appear in the wrong position. | [Schema](../schemas/handoff.schema.json) checks structure. [Blood](../audit.blood) checks order, repeats, status and evidence labels. The host still has to verify the work. |
| The same role appears twice in optimization. | Each copied heading identifies the workflow, target, position and purpose. Compare stages 2 and 5 in Optimize. |
| Protocol success alone cannot establish a correct port. | The [worked port](../examples/numstat/README.md) compares real Git output and seeded byte streams on two compilers. An intentional defect only counts as detected if the faulty program builds and returns a wrong answer. |

## Measured context

The [97 stage selections](stages.csv) range from **1,382 to 2,091** ordinary o200k_base tokens. The mean is **1,702.92**. The full guidance set totals **7,204**, so selecting one stage reduces this text by **76.36%** on average. Each selection has equal weight. The comparison excludes task text, tool schemas, provider framing, project instructions and referenced files. It does not estimate billed savings or model quality.

[Measurement code](../tests/measure.py) prefixes the stage heading and joins AGENTS.md, the command, routed paths and role with one LF between files. The full set joins AGENTS.md and the sorted Markdown paths under commands, contexts, skills, rules and agents. The [report](budget.json) records hashes for the local Blood BPE counter and vocabulary. The 2,200-token review threshold leaves 109 tokens above the largest stage. The adapter checks the selected text against the recorded size and digest and reports when a caller's budget is too small. Recount the actual rendered provider request before sending it.

[History checks](../tests/audit-results.json) and the [0.0.22 comparison](../tests/pin-022/audit-results.json) each exercised 24 routes. All 1,431 expected outcomes matched on each compiler. The set includes repeated or missing stages, an incorrect but known role, blank evidence and continuation after a stop. The [blocked example](../examples/transcript.json) illustrates where the evidence ends. No live provider answers were collected.

## Lessons from ECC and Blood projects

The [ECC](https://github.com/affaan-m/ECC) snapshot used for the comparison had 328 skills, 72 roles, 99 commands and 121 rules. Its [lean profile](https://github.com/affaan-m/ECC/blob/b5aa19e15c8fd370319ea22f8d1104d42aa0af34/manifests/context-profiles/lean@1.json) specifies three eager skills with 8,000 tokens. Ten common rules plus its reviewer and review context measured 7,886 tokens when counted as two bundles. ECC’s [install profiles](https://github.com/affaan-m/ECC/blob/b5aa19e15c8fd370319ea22f8d1104d42aa0af34/manifests/install-profiles.json) helped inform the decision to separate selection from execution. Both linked manifests match the inspected snapshot after normalizing line endings. The [Agent Skills specification](https://agentskills.io/specification) supports discovery via names and descriptions. Vessel keeps each skill together with its references.

Necronomicon supplied the candidate set. I checked the following repositories at the linked revisions and used the documented design choices as comparison points. Their benchmark claims were not independently reproduced here.

| Primary source | Decision |
| --- | --- |
| [blood-agent-skill](https://github.com/Alyhnte/blood-agent-skill/tree/52d0294ef73c97e95a3e4772fb24711e13013f28/verify) and [blood-skills](https://github.com/build-on-blood/blood-skills/tree/c6d7f0b026e995a45558c4089632788e79f1a39b) | Put runnable examples and compiler pins next to the teaching material. Confirm idioms on the target compiler. |
| [blood-port](https://github.com/Charled1/blood-port/tree/94e20b8f073ff56ce4827a7e4994ec1349de74c4) | Preserve a separately implemented oracle. Use raw bytes for paths and compare errors and exit codes too. See [port survey](PORTS.md). |
| [blood-cassette](https://github.com/lestercrafton/blood-cassette/tree/9b3be54eb2f05625bcf74751c96b6a59587c4376) | Keep deterministic replay receipts. Preserve the original failure even after a successful replay. |
| [pearl](https://github.com/vasilvestre/pearl/tree/4dc13edf1960606e4e7014b76ddce629050f30f4) | Separate the task, transcript and independent scoring. The Docker benchmark was outside this Windows trial. |

## Pilot and acceptance criteria

1. **Keep discovery local to each provider.** Preserve the host’s precedence rules, project scope and link behavior. Check native skill mentions before expanding the body. Use the host’s existing permission checks. When the user declines, suppress optional guidance. Include each selected body once.
2. **Preview without writes.** Bind each evidence receipt to a run, project, revision, attempt, provider and stage. Reject another run’s receipts and drop cancelled results. Have a trusted host collect and review the bytes. Test provider cancellation, project switching, missing capabilities and restart behavior before integrating.
3. **Assess quality independently.** Freeze the [eight briefs](../examples/cases/tasks.json), repository snapshots and model version. Alternate control and guided conditions three times per brief for 48 responses. Mask the condition when scoring. Compare artifacts and actions with the stated criteria. A test claim requires a receipt. Record paired wins, losses and ties per brief, missed checks, unauthorized changes, median duration and p95 prompt tokens. Stop for unexpected writes. Keep this small pilot exploratory.

This pilot is a proposed evaluation. The archived evidence covers the local tools and examples. It contains no live provider evaluations.
