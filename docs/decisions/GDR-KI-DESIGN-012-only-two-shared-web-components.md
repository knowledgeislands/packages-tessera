---
ki-id: GDR-KI-DESIGN-012
title: 'Only two shared web components'
date: 2026-10-18
ki-status: current
ki-decision-type: governance
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/gdr
---

# GDR-KI-DESIGN-012: Only two shared web components

## Context

PDR-KI-OBSERVA-002 in the Observatory says "shared values, never shared rendering". The design brief proposed five Lit components, but on the test of "both surfaces use it" only the glyph and the hex map qualify. The site's cartouche and journey rail, and the app's status chip, are each used by one surface.

## Decision

**Only elements both surfaces share become components: `<tessera-glyph>` and `<tessera-hexmap>`** (decided 18 October 2026). Everything else (buttons, dialogs, forms, tables, cartouches) is a pattern each surface builds from tokens.

- The two are framework-neutral Custom Elements, styled from tokens only, and server-rendered on the site with Declarative Shadow DOM so pages read without JavaScript.
- Each exports its stylesheet as a string so the app's density and contrast tests can read it.
- Lit is the proposed implementation, pending the spike KI-DESIGN-ELE-001.

## Consequences

- `tessera` holds the two components and nothing else.
- The exception to PDR-002 is to be recorded in a later Observatory decision record, not yet written. PDR-KI-OBSERVA-008 covers only the tokens and glyphs, and 007 was already taken by feedback.
- Site-only and app-only patterns live in their own repositories.

## References

- docs/specs/components.md.
- `packages/tessera`.
