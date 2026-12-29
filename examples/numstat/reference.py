"""Independent byte-splitting reference for the Vessel Git summary exercise."""
from __future__ import annotations

import re

LIMIT = 1 << 20
MAX = (1 << 64) - 1


def reference(data: bytes) -> dict[str, int]:
    """Reject malformed output as a unit and never decode pathnames."""
    if len(data) > LIMIT:
        raise ValueError("limit")
    records = iter(data.split(b"\0"))
    files = binaries = added = deleted = 0
    for record in records:
        if not record:
            if next(records, None) is not None:
                raise ValueError("empty frame")
            return dict(files=files, binaries=binaries, added=added, deleted=deleted)
        ins, dels, path = record.split(b"\t", 2)
        if not path:
            if not next(records, None) or not next(records, None):
                raise ValueError("missing name in two-path frame")
        if ins == dels == b"-":
            binaries += 1
        else:
            if not all(re.fullmatch(rb"0|[1-9][0-9]{0,19}", value) for value in (ins, dels)):
                raise ValueError("bad decimal")
            added += int(ins)
            deleted += int(dels)
            if max(added, deleted) > MAX:
                raise ValueError("overflow")
        files += 1
    raise ValueError("missing final NUL")
