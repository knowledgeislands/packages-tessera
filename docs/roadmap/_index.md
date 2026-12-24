---
ki-areas: { ART: 2, BENCH: 1, ELE: 1, ICO: 1, MAP: 2, OBS: 15, SYM: 1, SYS: 1, TIL: 4, TOK: 2, TOOL: 1 }
ki-work: ki.apex
---

# Roadmap issue ledger

This ledger reserves fixed issuing-area namespaces. Allocate the next work item in its area as one greater than that area's high-water mark; never lower a value or reuse an issued number after a record is pruned. Reserve a number by committing this ledger's advance on its own before writing the record. Areas are not mutable themes or groups.

- `ART` reserves through `002`.
- `BENCH` reserves through `001`.
- `ELE` reserves through `001`.
- `ICO` reserves through `001`.
- `MAP` reserves through `002`.
- `OBS` reserves through `015`.
- `SYM` reserves through `001`.
- `SYS` reserves through `001`.
- `TIL` reserves through `004`.
- `TOK` reserves through `002`.
- `TOOL` reserves through `001`.
