---
ki-id: KI-DESIGN-TOOL-001
ki-area: TOOL
title: Rename tessera-elements
ki-project: design-system
ki-component: elements
ki-kind: deliver
ki-purpose: governance
ki-priority: low
ki-size: m
ki-assignee: work/ki.tools
ki-status: done
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: 4d3a563b251e66ef0f93c08392c303e017ad0ce9
ki-created-at: 2026-12-19T09:00:00Z
ki-updated-at: 2026-12-19T12:00:00Z
---

# KI-DESIGN-TOOL-001: Rename tessera-elements

## Goal

The web component package `packages/tessera/` becomes `tessera-elements` in one release that consumers re-vendor, so that `ki-repo-packages`' PKG-7 passes.

## Context

The rule is ELEMENTS-NAME (Kris, 22 November 2026), homed in `ki-repo-packages`: a web component package is named for its elements. `ki repo audit` warns PKG-7 on `packages/tessera/`. The rename breaks every consumer, so it ships in one release. Kris approved it on 19 December 2026. The change document is [Package renames (24)](https://github.com/krisb/ki-cairn-store/blob/main/work/ki/ki.tools/24-package-renames.change.md); its sibling is STOA-TOOL-003 in `packages-stoa`.

## Boundary

- **In:** the package's name, its directory and workspace references, its exports and `customElements` paths, tests, scripts, the README, the changelog (marked **Breaking**, with a migration line), the sync paragraph in `AGENTS.md`, and the release.
- **Out:** each consumer's re-vendor, which its owner makes; the element tags, classes and behaviour, which do not change; the other six packages' names; publishing to a registry.

## Pull

### Approach

Move the folder with `git mv` to `packages/tessera-elements/`, set `name` to `tessera-elements`, and follow the name through the workspace dependency, imports, `.ki.toml`, the catalogue, the manifest script, Storybook and the documents. No alias is kept: the old name is dropped in the same release. A consumer deletes `tessera-lock.json` and `packages/tessera/`, then vendors the new package, which writes `tessera-elements-lock.json`.

### Acceptance

`ki repo audit` no longer warns PKG-7 and adds no warning; `bun run test`, typecheck and lint pass; the changelog marks the break and tells a consumer how to re-vendor; the release is tagged `v<version>` on `main`.

### Repositories

packages-tessera.

## Review

### Delivered

The boundary in Pull held: the web component package `packages/tessera/` is now `packages/tessera-elements/`, named `tessera-elements`, in one release (Tessera 0.12.0, tag `v0.12.0` on `main`). Baseline `4d3a563b251e66ef0f93c08392c303e017ad0ce9`; the rename is commit `4e49e2c` and the release commit `52f99ca`. Out of scope and untouched: each consumer's re-vendor, the element tags, classes and behaviour, the other six packages' names, and any registry publication.

### Change Summary

The folder moved with `git mv`; the name, workspace references, imports, exports, `customElements` paths, tests, scripts, README, `AGENTS.md` sync paragraph and demo-board paths follow the new name. `CHANGELOG.md` 0.12.0 marks the change **Breaking** with a migration line. No alias is kept, as approved.

### Verification

Release 0.12.0 evidence: the tests passed, and the `ki repo audit` of the repository is clean of PKG-7 and adds no warning.

### Outstanding concerns

None. Consumers (Eugene, Moss, Poise, Loreward, and mystory, parked with True North) re-vendor with their owners and track it themselves, not through this record.

### Post-change review

Goal, scope and acceptance met: PKG-7 no longer warns, the changelog tells a consumer how to re-vendor, and the release is tagged on `main`. No regression risk beyond the declared break.

### Mini recap

Rename delivered and released as 0.12.0, verified by passing tests and a PKG-7-clean audit, with no concerns. No learning to promote.

## Done

Accepted 2026-12-19 by Kris Brown on the review packet above.

## Discussion

Kris approved the rename on 19 December 2026; element tags, classes and behaviour are unchanged.
