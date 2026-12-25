---
ki-id: GDR-KI-DESIGN-017
title: 'ki-design is the home of the design kit'
date: 2026-10-18
ki-status: current
ki-decision-type: governance
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/gdr
---

# GDR-KI-DESIGN-017: ki-design is the home of the design kit

> **Note.** The repository is `knowledgeislands/packages-tessera` and the design system is named Tessera, in the package repository shape. The packages are unscoped, `tessera` and `tessera-<layer>`, and consumers vendor and lock each one rather than install it. The decision below stands for the home and the charter; its name and package scope are those this note gives. Its id keeps the `KI-DESIGN` scope.

## Context

The shared design kit needed a home. The review recommended `ki-design` over `apps-common`: `apps-*` repositories are deployable apps and "common" names a bucket, while `ki-design` would sit beside the Aesthetics prose canon as `ki-specifications` sits beside the Philosophy. Kit chose `ki-design`, and the repository was created and made public.

## Decision

**`knowledgeislands/ki-design` holds the machine-readable design system:** tokens, glyphs, the symbol library, the tile contract and sets, the hex map engine, the shared elements and the spec.

- Its charter is things both surfaces render with: no app code, no data access, no instruments, no network calls at runtime.
- `ki-principal` wins on meaning; `ki-design` wins on values.
- It is public under the MIT licence and conforms to the Knowledge Islands repository standard.

## Consequences

- Package names are `@knowledgeislands/*`.
- Consumers take tagged releases, each with a token digest.
- Generated art in the repository is treated as unlicensed until the art-licensing decision is recorded.

## References

- README and docs/specs/governance.md.
