---
ki-id: KI-DESIGN-TOK-002
ki-area: TOK
title: DTCG 2025.10 conformance
ki-project: design-system
ki-component: tokens
ki-kind: deliver
ki-purpose: corrective
ki-priority: medium
ki-size: m
ki-assignee: work/ki.apex
ki-status: cancelled
ki-resolution: merged
ki-resolution-target: KI-DESIGN-BENCH-001
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-13T12:30:00Z
ki-updated-at: 2026-12-27T12:15:00Z
---

# KI-DESIGN-TOK-002: DTCG 2025.10 conformance

## Goal

`packages/tessera-tokens/tokens.json` conforms to the stable 2025.10 edition of the Design Tokens Community Group format, or the record names each form kept and why, and the generators read whichever form results.

## Context

Canon's benchmark read `tokens.json` against the stable 2025.10 edition, on `main` with 92 tokens, by a small script of the format's structural rules (there is no official validator).

**Conforms:** the file parses; every token has a `$value` and a `$type` (66 colour, 14 dimension, 6 font family, 3 duration, 2 number, 1 cubic Bézier), mostly inherited from the group; no name starts with `$` or holds `{`, `}` or `.`; the one alias, `color.terrain.ocean` = `{color.tile.water}`, resolves; `$deprecated` is a string, which the edition allows; font families are arrays and the easing is four numbers; the light and dark appearances sit in a vendor `$extensions` key and in `color.role.light` and `color.role.dark` groups, which the edition leaves to the author.

**Gaps:**

- 65 colours are hex strings, not colour objects (`color.core.navy` = `"#0f2440"`; the edition wants a colour space, components and an optional hex).
- 14 dimensions are strings, not value and unit objects (`space.2` = `"2px"`).
- 3 durations are strings (`motion.duration.state` = `"160ms"`).
- 12 tokens have no `$description` (`space.*`, `radius.*`); the edition does not require one.
- The kit's own `catalogue.json` lists 73 tokens against the file's 92: it folds the light and dark roles into names with no appearance (`color.role.accent`, where the file holds `color.role.light.accent` and `color.role.dark.accent`).

The generators (CSS variables, Tailwind v4 theme, the WCAG contrast checks) read the string forms today, and Stoa and Atrium do not take values from this file.

## Boundary

- **In:** the choice between the edition's object forms and the current string forms; the value forms in `tokens.json`; the descriptions for the 12 tokens; the generators and contrast tests that read the file; the catalogue's token list, so it states the same tokens as the file; a conformance script kept with the package.
- **Out:** changing any token's name, meaning or resulting value (a colour stays the same colour); the consumers' adoption of the file (Stoa and Atrium); any change to Canon. This record is captured only: no token is changed until it is adopted.

## Cancelled

Folded into KI-DESIGN-BENCH-001, Canon benchmark checks, which now carries the DTCG conformance check, its gaps and its open question. Nothing was started.

## Discussion

### Open questions

- Whether the file moves to the edition's object forms, or keeps the string forms and says so, is a choice for the owner; this record carries it as its first step.
