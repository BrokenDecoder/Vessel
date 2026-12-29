# Port acceptance

Freeze source URL, commit, license, target OS, compiler and comparison method. Fill examples/port-plan.md before translating. Separate supported behavior from explicit exclusions.

| Source behavior | Decision to record | Required probe |
| --- | --- | --- |
| Rust borrowed text | lender, ownership after storage | mutate source after storing |
| Python integer | chosen width and overflow policy | minimum, maximum and one beyond |
| JS strings | UTF-16 indices versus UTF-8 bytes | astral character before a delimiter |
| Go map / slice | missing key versus zero, aliasing | absent, empty and shared mutation |
| CLI | argument order, streams, status | spaces, empty stdin and invalid flag |
| Data format | duplicate keys, ordering, numeric precision | conflicting keys, null, large integer |
| Host integration | paths, clock, signals, process lifetime | denied access, timeout and interrupted write |

Run the original and candidate on identical bytes. Choose byte equality for wire formats, structured equality only when order and whitespace lack meaning. Preserve malformed input and errors. Never strip whitespace merely to pass. Reduce a mismatch to one input, save the expected result and rerun it after the fix. Keep side effects isolated. Never replay a write against user state.

A partial implementation can ship as a named subset with the exclusions visible. Record unverified items separately from mismatches.
