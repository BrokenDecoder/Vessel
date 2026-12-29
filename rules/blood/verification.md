# Evidence required for a change

Run from the target package or its workspace. Record commands, working directory, compiler version and exit codes.

- Begin with a smallest failing test. Run blood test -k 'name' for iteration and blood test . for the package. Inspect picked, executed, cached, passed, failed, refused and skipped. A cached pass gives no fresh execution evidence. Zero picked leaves the claim untested.
- Run blood check . and blood lint . separately. Compile the real entry point with blood build --dev namespace.main -o OUTPUT. Exercise stdin, stdout, stderr and exit status using a disposable directory. A library needs a consumer or a public API test.
- When a diagnostic mentions callee_facts, isolate the first concrete error in its dependency. Check a live signature before changing ownership. Restore the minimal intended contract, then rerun the original reproduction.
- For timing claims use a release build and blood profile first. Match corpus, CPU, compiler flags, startup treatment and cache state. Give samples and the spread. Do not infer speed from a dev build.
- For compiler work, follow that checkout's stronger finish gates. Package checks alone cannot certify a compiler change. Report any missing host, skipped oracle or unverified platform.
