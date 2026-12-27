---
ki-id: KI-DESIGN-SYS-001
ki-area: SYS
title: Common design system
ki-project: design-system
ki-kind: deliver
ki-purpose: capability
ki-priority: medium
ki-size: l
ki-assignee: work/ki.tools
ki-status: cancelled
ki-resolution: returned
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-24T10:00:00Z
ki-updated-at: 2026-12-27T12:15:00Z
---

# KI-DESIGN-SYS-001: Common design system

## Goal

One common way of approaching everything drawn in an app or a site, from principles and token names to wording, information architecture and the names of the frame's parts, kept in Canon (`packages-canon`, documents only) and followed by Stoa, Atrium and Tessera, with each library's catalogue, each app's guide and a deviation rule.

## Context

Held, and frozen until Kris lifts the design freeze. The record moved here from the Cairn store's ki.tools package, where it was the change document Common design system, closed by CONVERGE-ROADMAP; the last version of that document is at [ki-cairn-store `ae03c3d09`](https://github.com/krisb/ki-cairn-store/blob/ae03c3d09fd5b9335c49904df29c82370a7f74ef/work/ki/ki.tools/23-common-design-system.change.md), and its work document at [the same commit](https://github.com/krisb/ki-cairn-store/blob/ae03c3d09fd5b9335c49904df29c82370a7f74ef/work/ki/ki.tools/23-common-design-system.work.md). Ferris holds it as quartermaster of ki.tools; Limner is the design reviewer, Gilder owns the `ki-design-system` skill, and Wayland (Wayfinder), Poise (Compass) and the sites' leads (Stoa) adopt it. It starts from the interaction contract, whose exception register models the deviation rule. This repository holds the record because its roadmap is the one that exists across the three libraries; Canon, which holds the documents, has no roadmap of its own.

**The model.** Three layers, three owners: the common system (principles, foundations, token names, interaction, accessibility, wording, information architecture, names of the frame's parts), each library's catalogue (a list of its units by atomic level, as `catalogue.json`), and each app's guide (its use of the libraries, with its approved exceptions). Each lower layer cites the one above and repeats none of it; a library names the section it follows and never imports it as a base. Guidance stays in documents and code in Stoa and Atrium; token values stay in Tessera.

**The sections.** Principles; foundations; the frame; atoms to organisms with one page shape per entry; interaction; accessibility (WCAG 2.2 AA); a content style guide; patterns as a layer of their own; information architecture; deviation and contribution; status and a visible backlog.

**The deviation rule.** Anything that does not follow the design system is either unique to it, recorded as an approved exception in its own guide with reason, approver and date, or a correction fed back to the common system or catalogue, after which the deviation goes. Entry needs published criteria (useful, unique, usable, consistent, versatile) and a review group of the holder, the design reviewer and the library's keeper. The check `ds-deviation` reports a difference with no recorded exception and no open correction; during the freeze it only reports.

**The order and the freeze.** Gather what exists; the frame and atoms bottom up; molecules and organisms; patterns and information architecture. Each stage lands as a release that libraries and apps adopt at their own pace. No quirk fixes meanwhile beyond rows awaiting the owner's sign-off (the Wayfinder general availability change in the Cairn store); the freeze holds until the owner lifts it.

**Open work.** Each item names its holder and what it waits on.

- The five page templates (Ferris, with Limner and Quire). Left: reconcile Atrium's five content templates with the Wayfinder's seven archived boards (M-04), and write Stoa's agreed region mapping when its extension is (X-10). Outcome: frame-section.
- The benchmark check (Ferris, Gilder). Left: DTCG conformance of Tessera's token source (G-01), the WCAG 2.2 named checks (G-06), an ARIA pattern for each Atrium part (G-07) and the frame read against Apple HIG (G-08); gaps are roadmap records. Outcome: benchmark.
- Atoms, bottom up (Ferris). Left: Canon's atom entries (M-02); the catalogue schema for both libraries (G-02); the kits registering their tokens with Canon and settling three colour names; one scale for space.
- The viewer (Ferris, Wayland, Poise), after atoms. Left: Compass's view of Atrium's half (Poise, M-09), the live library (M-10), and embedding Storybook against extending Atrium's explorer. The matrix is Built, not Checked: its next acceptance uses real released catalogues, audits concept rows and rendered-cell counts per kit, and checks all five CANON-SCOPE points.
- Molecules and organisms (Ferris), after atoms. Left: the remaining sections and each library's units moved onto the template (M-01).
- Information architecture (Ferris, Limner), after molecules and organisms. Left: perspectives, pages, navigation and routes as a model, and the shared perspectives (M-03).
- The deviation rule and its check (Gilder, Ferris), after the page templates. Left: build `ds-deviation` (G-09), a contribution route (G-10), and an Exceptions section in each app guide seeded from the interaction contract.
- App guides (Wayland, Poise), after the deviation rule. Each app's guide cites Canon and the catalogues, holds its routes and lists its exceptions. Not started.
- Kits and apps take the releases (Ferris, Wayland, Poise), after the app guides. Ferris: Tessera's Solar, the size scale, Stoa's story names. Wayland: Atrium 0.138.0 to 0.140.1, the Command Bar rename, the top bar hover popover, the Themes rename. Poise: Compass takes the current Stoa and Atrium and the Frame names. Eugene: whether the demo presentations stay without a menu.
- Lift the freeze (Kris). The freeze ends when the owner says; releasing this hold is that word.
- Apply the shell glossary review in Canon (Ferris), in progress: [Glossary review](https://github.com/knowledgeislands/packages-canon/blob/main/docs/working-papers/glossary-review.md).
- Canon documents as entries (Ferris), built: [Canon document review](https://github.com/knowledgeislands/packages-canon/blob/main/docs/working-papers/perspective-review/_index.md#canon-documents-at-9a354340); loading chip placeholders block staging.
- First Wayfinder Canon perspective, checked: [First perspective review](https://github.com/knowledgeislands/packages-canon/blob/main/docs/working-papers/perspective-review/_index.md); live Stoa and the rest of the catalogue remain deferred.
- Check the Canon and mark-up builds against the plates (Limner), to do: [Canon and mark-up plates](https://github.com/knowledgeislands/packages-canon/blob/main/docs/working-papers/kris-feedback/mock-ups/index.md); awaiting frozen builds for design review before staging.

Settled and landed already: the Beacon perspective is signed off as drawn, both stray cache folders are removed, and Compass adds Solar, following the sun from a place typed in Settings.

**Open items.**

- The viewer's technology is left to the viewer step; how long the freeze lasts is for Kris.
- Tessera's voice, colour and typography specs stay in Tessera until the site's interface is extracted; when and how the site's brand kit is shaped is not settled.
- The skill's shell terms and Atrium's code names change as breaking changes announced to Wayland and Poise.
- The interaction contract and the app model design (`app-ia`) move their general parts here and keep only what is Atrium's.

## Boundary

- **In:** the model, sections and order of Canon, the deviation rule and its check, and the in-app views of it.
- **Out:** the design system's content, any visual change during the freeze, Tessera's token values and a site's own design system (ADR-STOA-061).

## Cancelled

Returned to ideas on Kris's word. This repository has no ideas place, so the idea now waits in Knowledge Islands Principal's Harbour area, `+/_harbour/common-design-system.md`, serving the Design system Project. Nothing in Canon or the libraries changes with it.

## Discussion

### The agreed design

The design as agreed, whole and as the change document carried it (its link to Limner's board points at the board's HTML page in the store at the same commit).

- **Structure.** Canon is the common design system, kept by Ferris. Stoa (browsers), Atrium (rich desktop apps) and Tessera (rendering only) are peer libraries that cite it; a consumer app has an interface, rendering and brand kit. One size scale in 2 px steps; control height 26 px, Stoa's 36 px an approved exception.
- **Themes.** Appearance is System, Light or Dark; Palette is colours only; Solar is an Appearance choice only where a kit enables it, today Stoa on the websites and Compass; branded sites offer no selector.
- **Parts.** Tabs are folder tabs, segmented controls raised chips, never borrowing each other's look; the command bar binds Super+K; page titles and navigation use Title Case.
- **Frames.** A Frame is a View with a Header, Footer, Body and edge treatments; the App Frame holds the App Header and Body, with Perspective and Page Frames within; each tab keeps its own history; a Blade is a drill-in panel, never a collapsed Sidebar; breaking renames ship with no aliases.
- **Canon pages.** One eleven-section entry format. The kit matrix follows option A of [Limner's board](https://github.com/krisb/ki-cairn-store/blob/ae03c3d09fd5b9335c49904df29c82370a7f74ef/work/ki/ki.tools/canon-scope.html): concepts alphabetical within each level, a Gaps only filter, each empty cell saying whether the part is missing, uncatalogued or has no demo; each app's own pages go to its Anatomy.
- **The Beacon.** A native Swift Shell with the Bun-compiled Agent in one bundle, its own app and version `1.1.0`, rolled straight forward on both Macs, managed locally with the Wayfinder. Gate: summed footprint at most 80 MB after 24 hours. The terra spike showed the host runs under Bun, but notices from an ad hoc bundle failed. Open: whether each Mac needs Swift or a prebuilt Shell is kept, waiting on the attended notification test.
