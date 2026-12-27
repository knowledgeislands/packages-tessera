---
ki-id: GDR-KI-DESIGN-040
title: 'The hex terrain pilot choices'
date: 2026-12-19
ki-status: current
ki-decision-type: governance
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/gdr
---

# GDR-KI-DESIGN-040: The hex terrain pilot choices

## Context

The hex terrain composition proposal and its mathematics (`docs/specs/hex-terrain-composition.md` and `hex-terrain-mathematics.md`) carried recommendations for the first pilot, and the design brief still held an open item for further isometric building images. Kris answered every question, each on its recommendation.

## Decision

**The first hex terrain pilot takes each recommendation in the composition proposal and its mathematics, and the extra isometric building images are dropped.** The choices are:

- **Scale and height.** One grid: the cell is the semantic hex and a Capital is seven cells. A height unit is a quarter of the corner radius.
- **Surface.** The first pilot uses straight-edge, centre-mean triangulation, with level pads under buildings.
- **Connections.** Per-cell corners only; no profile detail, split-height corners or water level beyond them for the pilot.
- **Minimum size.** The proposed display ranges are tested, not fixed in advance.
- **First test.** Pilot 0: a flat-colour `renderTerrainSvg` and one 19-cell fixture.
- **Footprint union.** Its fields and versioning are decided after Pilot 0 passes; the manifest and renderer stay as they are until then.
- **Further building images.** The extra isometric building images are dropped from the plan.

## Consequences

- The composition and mathematics specifications mark these choices Agreed; the rest of the proposal stays Proposed.
- Pilot 0 waits as an idea, Hex terrain Pilot 0, in Knowledge Islands Principal's Harbour area; nothing is built by this record.
- The design brief's open item on further references is closed as dropped.

## References

- hex-terrain-composition.md and hex-terrain-mathematics.md.
- [GDR-KI-DESIGN-038](GDR-KI-DESIGN-038-ancient-is-the-only-isometric-tile-set-the-flat-chart-keeps-its-engraved-treatment.md): Ancient is the only isometric tile set.
