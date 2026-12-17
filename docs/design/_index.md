# Design

What stands here, the decisions behind it and what was considered. The sidecar beside this page, [`_index.json`](_index.json), lists each design with its technical details. Tessera's design documents live beside their data, so the sidecar points to them by relative path rather than holding them here.

## The design system

[design.md](../../design.md) (`design`) is the short entry point: essence, principles, hard rules and status words. The [spec](../specs/_index.md) holds one file for each area, each listed under its own id with the prefix `spec-`: `spec-world`, `spec-meaning`, `spec-glossary`, `spec-voice`, `spec-colour`, `spec-typography`, `spec-layout`, `spec-iconography`, `spec-illustration`, `spec-tiles-and-buildings`, `spec-hex-terrain-composition`, `spec-hex-terrain-mathematics`, `spec-motion`, `spec-components`, `spec-maps`, `spec-accessibility` and `spec-governance`. All are drafts. The [design brief](../briefs/design-brief.md) (`design-brief`) and the [concept atlas](../briefs/concept-atlas.md) (`concept-atlas`) say why it looks as it does.

## Boards

- **Design review boards:** the nine boards of the published design review, each `review-` and its subject (`review-overview`, `review-meaning`, `review-colour`, `review-type`, `review-icons`, `review-tiles`, `review-structure`, `review-decisions`, `review-arcadia`). They are built from templates and not edited by hand.
- **Observatory:** the [screen spec](../design-review/observatory/observatory-design.md) (`observatory-design`) and its seven screen boards: `observatory-shell`, `observatory-attend`, `observatory-observe1`, `observatory-observe2`, `observatory-act`, `observatory-extend` and `observatory-map`.
- **Demo boards:** the generated [demo boards](design-system/demos/) (`demo-boards`) that show each unit alone, listed in the sidecar as one folder entry.
- **Early explorations:** the seven exploration boards (`exploration-main`, `exploration-hexkit`, `exploration-homehero`, `exploration-knownlands`, `exploration-localapp`, `exploration-overnight` and `exploration-symbols`).

Tessera's decisions are in [docs/decisions/](../decisions/_index.md), and its open questions in [open.md](../open.md).
