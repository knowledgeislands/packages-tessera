---
ki-id: KI-DESIGN-TIL-004
ki-area: TIL
title: Hex terrain Pilot 0
ki-project: design-system
ki-component: tiles
ki-kind: deliver
ki-purpose: capability
ki-priority: low
ki-size: m
ki-assignee: work/ki.tools
ki-status: cancelled
ki-resolution: returned
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-19T12:00:00Z
ki-updated-at: 2026-12-27T13:17:00Z
---

# KI-DESIGN-TIL-004: Hex terrain Pilot 0

## Goal

`tessera-hexmap` gains a flat-colour `renderTerrainSvg` beside `renderArchipelagoSvg`, drawn from `(q, r, b, h0 to h5, material)` cells over one 19-cell fixture island, with unit tests for every mathematical acceptance check, so that the geometry, visibility rules and draw order are proved before any painted material is involved.

## Context

[GDR-KI-DESIGN-040](../../decisions/GDR-KI-DESIGN-040-the-hex-terrain-pilot-choices.md) agrees the first pilot's choices: one grid, a height unit of a quarter of the corner radius, straight-edge centre-mean triangulation with level pads, per-cell corners only, and Pilot 0 as the smallest first test. The full description is under [Pilot 0 in the composition specification](../../specs/hex-terrain-composition.md#pilot-0-the-smallest-useful-test).

## Boundary

- **In:** the pure function, the fixture, its tests and one review board.
- **Out:** art, any change to the tile contract or the current renderer, the footprint union's fields (decided after this passes), and any release.

## Cancelled

Returned to ideas on Kris's word. This repository has no ideas place, so the idea now waits in Knowledge Islands Principal's Harbour area, `+/_harbour/hex-terrain-pilot-0.md`, serving the Design system Project. GDR-KI-DESIGN-040 and the composition specification stand. Nothing was started.

## Discussion

None yet.
