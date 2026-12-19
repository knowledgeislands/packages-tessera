---
ki-id: KI-DESIGN-TIL-003
ki-area: TIL
title: Tile lattice export
ki-project: design-system
ki-kind: deliver
ki-purpose: capability
ki-component: tiles
ki-size: s
ki-assignee: owner
ki-status: done
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: e04e91d8246dfa190363418f9dc0df7b402992d4
ki-created-at: 2026-12-06T14:30:00Z
ki-updated-at: 2026-12-19T00:00:00Z
---

# KI-DESIGN-TIL-003: Tile lattice export

## Goal

`tessera-tiles` exports the lattice its tiles stand on as plain data with a few pure helpers, so that an application drawing on the lattice, and `tessera-hexmap`, take its numbers from one place.

## Context

Tessera is about how things work together, not about artwork: the lattice is structure and belongs here, while the art stays with each application. The values already lived in `tileGeometry` and in the catalogue's `tiles.lattice`, but there was no module to read the neighbour rules or to map between cells and positions, so a consumer that needed them kept its own copy.

## Boundary

Structure only: no artwork, no tile drawings, no rendering. The release is a separate decision.

## Review

### Delivered

The approved boundary, structure only, delivered in commit `e3e40506c6b8d816057e0f1a9d0d236d8203135b` on baseline `e04e91d8246dfa190363418f9dc0df7b402992d4`. `lattice` and its helpers are exported from `tessera-tiles`; `tessera-hexmap` reads them; `tiles.lattice` in `catalogue.json` is generated from the export. No artwork, tile drawing or rendering was added. The work has shipped in every tagged release from `v0.4.0`.

### Change Summary

- `packages/tessera-tiles/src/lattice.ts` and `lattice.test.ts`: `lattice`, the neighbour rules and the cell helpers, exported from `src/index.ts`.
- `packages/tessera-hexmap/src/geometry.ts` and `coords.ts`: `iso`, its directions and its isometric positions taken from the export, pinned by `iso-parity.test.ts` against `iso-parity.golden.json`.
- `scripts/catalogue.ts` and `packages/tessera-tiles/catalogue.json`: `tiles.lattice` generated from the export.
- `packages/tessera-tiles/README.md` and `CHANGELOG.md` updated.
- Decision Records, Specifications and Guides: none changed; the specification points to `tileGeometry`, which is unchanged.

### Verification

On 17 December 2026, at `main`: `bun run test` (including the lattice tests, the hex map's golden parity test and `bun scripts/catalogue.ts --check`), `bun run self:typecheck` and `bun run self:lint` pass.

### Outstanding concerns

None.

### Post-change review

The goal is met: the hex map and the catalogue read the lattice from the one export, and the golden test shows the hex map's output unchanged. The scope stayed structural. Regression risk is low and guarded by the golden test. The record was set to `done` in the delivery commit without a recorded acceptance; it now waits for that acceptance.

### Mini recap

The lattice export is delivered, released and verified, with no concerns. No learning route is proposed.

## Done

Accepted by Kris on 19 December 2026, against the Review packet above. The lattice export has shipped in every tagged release from `v0.4.0`; no release follows from this acceptance.

## Discussion

### Dependencies

Depends on nothing. A consumer receives it with the tagged release it vendors.
