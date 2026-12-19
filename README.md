# Tessera

Tessera is the Knowledge Islands design system. A tessera is one tile of a mosaic; here each package is one: the design tokens, line glyphs, symbol library, tile sets, hex map engine and web components that the public site and the local app both render with. It lives at [`knowledgeislands/packages-tessera`](https://github.com/knowledgeislands/packages-tessera).

Each consumer copies the packages it uses whole into `packages/<package>/` and locks each one on its own, by SHA-256, in `<package>-lock.json`; nothing in a consumer's build fetches this repository. The tools that verify, compare and re-vendor a copy ship inside every package, in `tooling/`.

**Charter: things the surfaces render with.** No app code, no data access, no instruments. If both [knowledgeislands.info](https://knowledgeislands.info) and the local app (the Observatory) can use it to look like Knowledge Islands, it belongs here; if only one can, it stays in that app.

## Start here

| You are | Read |
| --- | --- |
| A person or an AI designer (Claude, ChatGPT, a design tool) picking this up cold | [design.md](design.md) — the short entry point: essence, principles, hard rules, status words and a map of the rest |
| Working on one area (colour, type, tiles, maps…) | [docs/specs/](docs/specs/_index.md) — one self-contained file per area |
| Looking for why something was decided, or what is still open | [docs/decisions/](docs/decisions/_index.md) and [open.md](docs/open.md) |
| Producing art or tiles | [docs/briefs/](docs/briefs/_index.md) — the tile-set, building, animation and Arcadia briefs, the prompt library and the glyph briefs, with the reference images |
| Wondering why it looks this way | [docs/briefs/design-brief.md](docs/briefs/design-brief.md) and [docs/briefs/concept-atlas.md](docs/briefs/concept-atlas.md) |
| Building with the toolkit | [packages/](#packages) below, and the [component library](docs/specs/components.md) by atomic level |
| Seeing every part on its own | [Storybook](#storybook) below |
| Planning work | [docs/roadmap/](docs/roadmap/) |
| Changing, releasing or vendoring a package | [AGENTS.md](AGENTS.md) and the [changelog](CHANGELOG.md) |

## Place in the Knowledge Islands ecosystem

The prose canon stays where it is: [Knowledge Islands Principal](https://github.com/knowledgeislands/ki-principal)'s `Pillars/Aesthetics` holds Visual Style, the Symbol Library, the Isometric Tiles and the Logo, and `Pillars/Philosophy` holds the meaning every symbol carries. This repository is to that canon what [KI Specifications](https://github.com/knowledgeislands/ki-specifications) is to the philosophy: the machine-readable authority built from it. A change of meaning is made in Principal first; a change of value or drawing is made here.

Consumers:

Tessera keeps no list of its consumers: a consumer is any repository that holds a `tessera*-lock.json`, and each finds a new release with its own `self:<package>:drift`. Today they are the public site, which vendors the tokens, glyphs, symbols, hex map renderer and brand art and renders from those copies, and the agent backpack, whose `ki-diagrams` skill vendors the tokens to paint its diagrams.

## Packages

Seven packages, each vendored and locked on its own, one per layer. One release numbers them all.

| Package | What it is | Level |
| --- | --- | --- |
| [`tessera-tokens`](packages/tessera-tokens) | Colour, type, space, radius and motion tokens in DTCG JSON, built to CSS custom properties (bare roles and Tailwind `--color-*`) with a digest | Tokens |
| [`tessera-icons`](packages/tessera-icons) | Line glyphs on a 24 grid, 1.5 stroke; an SVG sprite and a typed name list ([glyph briefs](docs/briefs/glyph-briefs.md)) | Tokens |
| [`tessera-symbols`](packages/tessera-symbols) | The symbol library as data: every canonical symbol, its meaning, status, glyph and where it surfaces | Tokens |
| [`tessera-tiles`](packages/tessera-tiles) | The tile-set contract: manifest schema, the id inventory every tile set must cover, and the sets themselves (Modern drawn, Ancient waiting on art) | Tokens |
| [`tessera-hexmap`](packages/tessera-hexmap) | Pure TypeScript hex geometry (pointy-top, axial), 2:1 dimetric projection, the `IslandMap` model, and flat and archipelago SVG renderers with no DOM | Organisms (renderers) |
| [`tessera-assets`](packages/tessera-assets) | Tessera's own brand art: the Arcadia painting, the logo roundel and favicon, and the site preview's hero and plate; never a consumer organisation's brand | Tokens |
| [`tessera-elements`](packages/tessera-elements) | Web components: `<tessera-glyph>` (an atom) and `<tessera-hexmap>` (an organism), in Lit, with `custom-elements.json` | Atoms, organisms |

[`packages/boundaries`](packages/boundaries) (`tessera-boundaries`) proves the module boundaries and the package rules; it is a repository check and never vendored.

Each package carries a `catalogue.json` that lists its components, tokens, glyphs, tiles, design documents and demos for tools that browse toolkits. `bun run self:catalogue` writes them from source, and `bun run test` fails when one is stale; the schema is vendored at [`docs/design/catalogue.schema.json`](docs/design/catalogue.schema.json).

Each `components[]` entry also has a static demo board, one self-contained HTML file at `docs/design/design-system/demos/<package>/<unit id>.html` (CANON-BOARD, ki.tools change 23), for the Cairn Wayfinder's Canon matrix, whose window runs no kit script and reaches no Storybook. A board is the unit's real markup in its default demo state with the kit's own CSS inlined in one `<style>`: no script, no network, no external font or image, at most 8 MB, drawn to fit a 180 px tall frame. A web component that builds itself on load publishes the markup its shadow root renders, made from the same exported functions and stylesheet the element uses; the island links on the archipelago board are inert. `bun run self:demos` writes them from `scripts/demo-boards.ts`, and `bun run test` runs `bun run self:demos:check`, which fails when a board is stale, missing, unexpected or breaks those rules. Never edit a board by hand, and give a new catalogue component its board there.

Each `components[]` entry also carries a `concept` (CANON-BOARD a, ki.tools change 23 section 4.10), set by id in `scripts/catalogue.ts`: lower-case kebab-case, singular, naming the thing and never the kit or a variant. The same thing shares one value across Tessera, Stoa and Atrium, and variants of one thing within a package share it too: `icon-glyph` (`tessera-glyph`; Stoa's `icons`) and `hex-map` (`tessera-hexmap` and both hex map renderers). The words more than one kit spells are `tooltip`, `icon-glyph`, `hex-map`, `command-bar`, `shortcut-registry`, `theme-picker`, `sidebar`, `timeline`, `base-styles`, `segmented-control`, `text-field`, `chip` and `button`. `glyphs.items` carry no concept. The vendored schema allows unknown properties, so it needs no change here; its canonical copy in `ki-agent-backpack` should document `concept` first.

Toolchain: Bun workspaces, Turbo, Biome, rumdl; `mise` pins Bun and Node. Run `bun install`, then `bun run test`.

## Storybook

[`apps/storybook`](apps/storybook) is Storybook for web components on Vite, built to static files. It shows every part by atomic level: the tokens, `<tessera-glyph>`, `<tessera-hexmap>` and the archipelago renderer, the [Observatory preview](apps/storybook/observatory) (not maintained) as a template on an invented sample estate, and the [site preview](apps/storybook/site-preview)'s Voyage home and Field Guide as pages. Each element's controls and docs come from `packages/tessera-elements/custom-elements.json`.

```sh
bun run self:storybook          # serves it on http://localhost:6006/
bun run self:storybook:build    # writes apps/storybook/dist/
bun run self:manifest           # regenerates packages/tessera-elements/custom-elements.json
```

Renders worth opening: `packages/tessera-tiles/sets/modern/arcadia-iso.png`, `packages/tessera-tiles/sets/modern/contact-sheet.png`, `packages/tessera-hexmap/examples/arcadia.png` and `arcadia-dark.png`, `packages/tessera-icons/contact-sheet.png`.

## Licence

The code and documentation in this repository are released under the [MIT License](LICENSE). The reference images and AI-generated art are not: they are owned by Knowledge Islands, all rights reserved, and may be reused only with the owner's permission ([the art-reuse decision](docs/decisions/GDR-KI-DESIGN-039-the-art-is-kris-brown-s-and-reuse-is-by-his-permission.md)). That default holds until he says otherwise.
