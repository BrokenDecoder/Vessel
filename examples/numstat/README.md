# Port a Git change summary to Blood

Use this small port to work through the [Windows plan](../windows-port.json). A review tool needs the number of changed entries, binary entries, insertions and deletions without loading filenames into its context. The [Blood implementation](main.blood) consumes the byte stream produced by [Git diff](https://git-scm.com/docs/git-diff#_other_diff_formats) with `--numstat -z`. The program reads standard input and writes one JSON object. It cannot invoke Git or touch a repository.

## Try the included build

In this directory on Windows x64, use PowerShell 7.4 or newer for a byte-preserving native pipeline. A Python command below writes raw input containing a rename, an ordinary change and a binary entry.

    python -c "import sys; sys.stdout.buffer.write(b'0\t0\t\0old\0new\0' + b'7\t2\tsource\0-\t-\timage\0')" | ./bin/numstat.exe

Expected JSON

    {"files":3,"binaries":1,"added":7,"deleted":2}

From a local Git worktree the same filter accepts `git diff --no-ext-diff --no-textconv --numstat -z HEAD --`. Check Git's exit status as well as the filter's. An upstream command that fails before it writes a byte is indistinguishable from an empty diff on stdin.

## Decisions

| Question | Answer |
| --- | --- |
| What was ported? | The [independent Python reference](reference.py) written for this exercise. Its byte digest was frozen before the translation. No Git source was copied. |
| What is a record? | Two decimal counts and a name separated by tabs and terminated by NUL. Paired paths have a NUL before two nonempty NUL-terminated names. One pair counts as one entry. |
| How are binary entries handled? | Two dashes in place of the counts add one binary entry and no line counts. Mixed numeric and dash fields fail. |
| Why bytes? | Newlines, tabs, non-ASCII and invalid UTF-8 bytes can occur in names. Names are skipped without decoding, copying, logging or opening them. |
| Which limits apply? | At most 1,048,576 input bytes. Each decimal and each sum must fit an unsigned 64-bit integer. Reject signs and redundant leading zeroes. Empty input produces four zeroes. |
| What signals failure? | Exit 2 for malformed frames or arithmetic overflow. Exit 3 for an input limit or I/O error. Rejected input produces a fixed diagnostic on stderr and no partial JSON. An output device failure can occur during a write. |
| What is excluded? | Human-readable diff formats, filenames, rename versus copy classification, higher-level repository policy, live shell execution by the filter and performance claims. |
| How do I undo it? | Stop calling this filter. It has no installed service, Git hook or persistent state. |

## Compare the implementations

Run in a disposable copy with Blood, Git and Python 3.10 or newer. The separate output name keeps the included executable unchanged.

    blood check .
    blood lint .
    blood test .
    blood build --dev numstat.main -o candidate.exe
    python -B -X utf8 compare.py candidate.exe
    python -B -X utf8 mutations.py candidate.exe

[Comparison](compare.py) runs Git on disposable trees, including paths with spaces and Unicode. It checks Git's own short statistics with rename detection enabled and disabled. The independent Python oracle also checks binary counts. A seeded corpus includes malformed, truncated, oversized and overflowing data. Success requires typed JSON equality, no stderr and exit 0. Rejections require the precise exit status, empty stdout and exact diagnostic bytes.

[Mutation testing](mutations.py) builds five deliberately incorrect versions in temporary packages. Each probe must first pass on the baseline. A faulty build must run and return a clean but wrong answer. A compile error, timeout or crash fails the exercise.

| Windows x64 result | Blood 0.0.22 | Blood 0.0.25 |
| --- | --- | --- |
| Pure function tests | 4 passed | 4 passed |
| Git comparisons | [8 matched](comparison-022.json) | [8 matched](comparison-025.json) |
| 1,000 distinct streams | 605 accepted and 395 rejected as expected | 605 accepted and 395 rejected as expected |
| Intentional faults detected | [5 of 5](mutations-022.json) | [5 of 5](mutations-025.json) |

The first run exposed a difference in the runtime's formatting of overflow. For `18446744073709551616\t1\tx\0`, 0.0.22 printed an empty error structure and 0.0.25 printed the type name. The final entry point maps malformed data and overflow to the same stable error contract on both compilers. The reference still rejects the original input. The test did not relax its output checks.

These checks exercised two Windows builds. Compiler versions, source digests, binary digests and Git observations identify the tested artifacts. Only the 0.0.25 example binary is included. The local paths in a development build can affect the binary digest after rebuilding.
