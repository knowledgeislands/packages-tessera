---
ki-id: KI-DESIGN-BENCH-001
ki-area: BENCH
title: Canon benchmark checks
ki-project: design-system
ki-component: tokens
ki-kind: deliver
ki-purpose: corrective
ki-priority: medium
ki-size: m
ki-assignee: work/ki.apex
ki-status: cancelled
ki-resolution: rejected
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-13T12:30:00Z
ki-updated-at: 2026-12-27T20:00:08Z
---

# KI-DESIGN-BENCH-001: Canon benchmark checks

## Goal

Tessera meets the two checks Canon's benchmark asks of it. Each WCAG 2.2 criterion that applies to Tessera has a recorded result for the unit it reaches, and each failure is its own roadmap record. `packages/tessera-tokens/tokens.json` conforms to the stable 2025.10 edition of the Design Tokens Community Group format, or the record names each form kept and why, and the generators read whichever form results.

## Context

### WCAG 2.2 named checks

Canon's benchmark measures each library against WCAG 2.2 AA. The floor (contrast, colour alone, keyboard parity) is stated; the criteria that version 2.2 added are to become named checks, one per criterion, with a recorded result for each unit that the criterion reaches. This record is the check for this library. The criteria and their levels:

- Target size (minimum), 2.5.8, AA: a pointer target is at least 24 by 24 CSS pixels, or meets a stated exception (spacing, an equivalent control, inline, user agent, essential).
- Focus not obscured (minimum), 2.4.11, AA: a focused control is not entirely hidden by sticky or overlaid content. The enhanced form, 2.4.12, is AAA.
- Focus appearance, 2.4.13, AAA: a focus indicator of a stated size and contrast. It is above the AA floor, so it is checked as Canon's one-ring rule (2 px, accent, named offsets), with the criterion as the measure.
- Dragging movements, 2.5.7, AA: every drag has a single-pointer alternative.
- Consistent help, 3.2.6, A: where help appears on several pages, it is in the same relative place.
- Redundant entry, 3.3.7, A: information the user already gave in the same process is not asked again.
- Accessible authentication (minimum), 3.3.8, AA: no step of signing in relies on a cognitive test.

Tessera owns tokens, glyphs, symbols, tile sets, the hex map engine and two web components, and is the owner of the focus and target values the other libraries should follow. Its accessibility spec states a focus ring of 2 px in the accent colour with a 2 px offset (on gold buttons a 2 px ink outline; on hexes the hex outline) and a 44 px touch target; its role pairs have contrast tests. The libraries differ in how they draw the ring, which is the reason the value is owned here.

Which criterion applies to which Tessera units:

- **Target size, 2.5.8:** the touch-target token (44 px) and the hexmap web component's selectable hexes at its smallest rendered size; the glyph element when it is used as a control. Check that the token is applied, not only stated.
- **Focus not obscured, 2.4.11, and focus appearance, 2.4.13:** the focus ring tokens and the hexmap element's focus outline; check the ring's size and the contrast of its colour against every role colour in light and dark, so the other libraries can inherit a measured value.
- **Dragging movements, 2.5.7:** the hexmap element if it pans or drags; none was found in the engine's source, so confirm and record not applicable.
- **Consistent help, 3.2.6:** not applicable: Tessera has no pages.
- **Redundant entry, 3.3.7:** not applicable: Tessera collects no input.
- **Accessible authentication, 3.3.8:** not applicable: Tessera has no sign-in.

### DTCG 2025.10 conformance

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

- **In:** the focus and target tokens and their use, the hexmap element, the recorded results, a roadmap record for each failure, and the measured focus contrast values for Canon; the choice between the edition's object forms and the current string forms, the value forms in `tokens.json`, the descriptions for the 12 tokens, the generators and contrast tests that read the file, the catalogue's token list so it states the same tokens as the file, and a conformance script kept with the package.
- **Out:** fixing a WCAG failure (its own record); how Atrium and Stoa draw the ring, which are their records; changing any token's name, meaning or resulting value (a colour stays the same colour); the consumers' adoption of the file; any change to Canon. No token is changed until this record is adopted.

## Cancelled

Cancelled on 27 December 2026 with Kris's agreement, in the Knowledge Islands roadmap cut: it is a survey for a benchmark, not a reported fault. It leaves no outstanding change.

## Discussion

### Open questions

- Whether the hexmap element pans or drags: the engine's source showed none, so dragging movements, 2.5.7, is expected to be recorded as not applicable once that is confirmed.
- Whether `tokens.json` moves to the edition's object forms, or keeps the string forms and says so, is a choice for the owner; the conformance part carries it as its first step.

### Merged record

The DTCG conformance record, KI-DESIGN-TOK-002, is folded into this one, since both are Canon's benchmark checks of the same token source under the same Project.
