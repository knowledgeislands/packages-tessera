---
ki-id: KI-DESIGN-BENCH-001
ki-area: BENCH
title: WCAG 2.2 named checks
ki-project: design-system
ki-component: tokens
ki-kind: audit
ki-purpose: governance
ki-priority: medium
ki-size: s
ki-assignee: work/ki.summit
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-13T12:30:00Z
ki-updated-at: 2026-12-17T04:40:00Z
---

# KI-DESIGN-BENCH-001: WCAG 2.2 named checks

## Goal

Each WCAG 2.2 criterion that applies to Tessera has a recorded result for the unit it reaches, and each failure is its own roadmap record.

## Context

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

## Boundary

- **In:** the focus and target tokens and their use, the hexmap element, the recorded results, a roadmap record for each failure, and the measured focus contrast values for Canon.
- **Out:** fixing a failure (its own record); how Atrium and Stoa draw the ring, which are their records; any change to Canon.

## Discussion

### Open questions

- Whether the hexmap element pans or drags: the engine's source showed none, so dragging movements, 2.5.7, is expected to be recorded as not applicable once that is confirmed.
