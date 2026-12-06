---
ki-id: KI-DESIGN-TIL-003
ki-area: TIL
title: Export the tile lattice from tessera-tiles
ki-kind: deliver
ki-purpose: capability
ki-component: tiles
ki-size: s
ki-assignee: owner
ki-status: done
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-06T14:30:00Z
ki-updated-at: 2026-12-06T14:30:00Z
---

# Export the tile lattice from tessera-tiles

## Goal

`tessera-tiles` exports the lattice its tiles stand on as plain data with a few pure helpers, so that an application drawing on the lattice, and `tessera-hexmap`, take its numbers from one place.

## Context

Tessera is about how things work together, not about artwork: the lattice is structure and belongs here, while the art stays with each application. The values already lived in `tileGeometry` and in the catalogue's `tiles.lattice`, but there was no module to read the neighbour rules or to map between cells and positions, so a consumer that needed them kept its own copy.

## Boundary

Structure only: no artwork, no tile drawings, no rendering. The release is a separate decision.

## Current state

Done in Unreleased. `lattice` and its helpers are exported from `tessera-tiles`; `tessera-hexmap` reads them; `tiles.lattice` in `catalogue.json` is generated from the export.

## Steps

- [x] Add `lattice`, the neighbour rules and the cell helpers to `tessera-tiles`, with tests.
- [x] Make `tessera-hexmap` take `iso`, its directions and its isometric positions from the export, with a golden test that its output is unchanged.
- [x] Generate `tiles.lattice` from the export and regenerate `catalogue.json`.
- [x] Update the package README and the changelog.

## Files touched

`packages/tessera-tiles/`, `packages/tessera-hexmap/`, `scripts/catalogue.ts`, `CHANGELOG.md`

## Verify

`bun run test`, `bun run self:typecheck`, `bun run self:lint` and `bun scripts/catalogue.ts --check` pass, and the hex map's golden output is byte-identical.

## Dependencies / blocks

Depends on nothing. A consumer receives it with the next tagged release.

## Documentation impact

### Decision Records

None.

### Specifications

None: the specification points to `tileGeometry`, which is unchanged.

### Guides

None.

### Roadmap

None.

## Done

Delivered in Unreleased.
