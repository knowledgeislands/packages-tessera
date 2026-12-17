---
ki-id: GDR-KI-DESIGN-002
title: 'Status labels: Official · Agreed · Proposed · Open'
date: 2026-10-18
ki-status: current
ki-decision-type: governance
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/gdr
---

# GDR-KI-DESIGN-002: Status labels: Official · Agreed · Proposed · Open

## Context

Every symbol, tile and design decision in this repository carries a status word, and the public site's Field Guide shows it on each entry. The words were _canon_, _decided_ and _proposed_, with open questions listed separately. "Canon" confused readers as a label, and "decided" did not say that enactment into `ki-principal` was still owed.

On 18 October 2026 Kit (Kris Brown) accepted the proposal to rename the labels to Official · Agreed · Proposed · Open: "rename Cannon to official".

## Decision

**The design system has four status labels, always in this order: Official · Agreed · Proposed · Open.**

- **Official** - ratified in `ki-principal`. Formerly _canon_.
- **Agreed** - agreed with the owner and being enacted into `ki-principal`. Formerly _decided_; where an official and an agreed item conflict, the agreed one wins.
- **Proposed** - usable in drafts and mockups, never shipped as settled.
- **Open** - a question still to answer, listed in open.md and drawn as meaning.md says until it is answered.

The data keys change with the labels. `tessera-symbols` uses `official`, `agreed` and `proposed`; Open belongs to questions rather than symbols, so it is not a symbol status.

The rename covers status labels only. Knowledge Islands Principal keeps its own use of "canon" and "canonical" for ratified knowledge in Pillars, and roadmap records keep the words they were written with.

## Consequences

- `packages/tessera-symbols` statuses, their tests and README, design.md's status vocabulary, the spec in `docs/specs/`, and the review boards use the new labels.
- Consumers that vendor the symbol library, such as the KI Website's Field Guide, map `official` and `agreed` and show Official and Agreed chips.
- Prose that means the body of ratified knowledge may still say "canon"; a status cell or chip never does.

## References

- design.md - the status vocabulary.
- docs/specs/meaning.md - meaning, and how to draw open items.
- `tessera-symbols` - the statuses as data.
