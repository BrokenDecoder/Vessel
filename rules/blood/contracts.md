# Blood contracts

1. Record the namespace, manifest, lock and compiler version before choosing syntax. Resolve the owning definition with blood map and blood show --sig. Add functionality to that owner. Avoid a second parser, path resolver or cache.
2. Mark exported items and fields pub and internal ones priv. Document public decisions with ///. Prefer a small pure function over a service when it only transforms values.
3. A plain parameter reads. Use mut for exclusive access and move for transfer at both boundaries. A view needs a live lender. Use from to limit lenders. A view returned from a temporary cannot be fixed by annotating a longer lifetime. Copy only the part that must survive. A linear resource must be consumed exactly once on every exit.
4. Treat str offsets as UTF-8 bytes. A valid ASCII delimiter is a boundary. A user-supplied column might count UTF-16 units or terminal cells. Convert at the protocol boundary. Validate before indexing. Prefer get_view or get_cloned when absence is expected.
5. Keep needs narrow. Declare fails for recoverable failure and propagate with ?. Use ?? only when a fallback is part of the contract. Option models expected absence. Never turn malformed input into successful empty output.
6. Use std.sys services at the edge. Keep validation separate from IO. Check cleanup on early returns and cancellation. An FFI declaration trusts native code. Review callbacks, ownership, thread affinity and lifetimes explicitly. Do not widen Host or add unsafe to fix a diagnostic.
