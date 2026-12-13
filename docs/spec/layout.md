---
title: Space, shape and layout
ki-status: draft
ki-updated: 2026-12-12
---

# Space, shape and layout

Whitespace is open sea and navigable distance. On the site be generous; in the app, density is the product. Spacing and radii are tokens in [`packages/tessera-tokens/tokens.json`](../../packages/tessera-tokens/tokens.json) (`space`, `radius`); this file holds how they are used, the borders and elevation rules, the grids, the app's density budget, and the responsive rules. The site's structure and patterns are in the site repository.

## Spacing

The scale is 4 / 8 based and each step is named by its size in pixels: `--space-2`, `--space-4`, `--space-8`, `--space-12`, `--space-16`, `--space-24`, `--space-32`, `--space-48`, `--space-64`.

| Step | Typical use |
| --- | --- |
| `space-2` | Hairline offsets, chip inner gap |
| `space-4` | Icon-to-text in dense rows |
| `space-8` | Table cell vertical padding, small gaps |
| `space-12` | Table cell horizontal padding, control padding |
| `space-16` | Phone gutter, card padding (app) |
| `space-24` | Pane padding, card padding (site) |
| `space-32` | Between groups |
| `space-48` | Section padding on phones |
| `space-64` | Section padding on desktop |
| `space-96` | Hero rhythm, "open sea" between Voyage chapters |

In the app, never add space that costs Beacon rows.

## Radii

`--radius-sm` (4 px), `--radius-md` (8 px), `--radius-lg` (16 px) and `--radius-round` (999 px) are tokens.

| Radius | Use |
| --- | --- |
| `sm` | Chips, tags, inputs, buttons (app and site) |
| `md` | Site cards, panels, popovers |
| `lg` | Site feature panels, archetype cards, illustration frames |
| `round` | Glyph roundels, journey step markers |

The app uses `sm` almost exclusively; tables and panes are square-edged.

## Borders and elevation

- **Hairline only.** Borders are 1 px in `--rule` (separation) or `--boundary` (controls). Focus is a 2 px ring ([accessibility.md](accessibility.md)).
- **No drop shadows** in either dialect's UI. Elevation is shown by a hairline and a change of surface (`--paper` to mist or a wash), never by blur.
- Painted art may carry soft shadows inside the picture; UI chrome never does.

## Grids and widths

| Context | Grid |
| --- | --- |
| Site, desktop | 12 columns, 24 px gutters, max content 1200 px; prose column max 68 ch (about 680 px) |
| Site, tablet | 8 columns, 24 px gutters |
| Site, phone | 4 columns, **16 px side gutter**, 16 px gutters |
| App, wide | 1440 px reference (a laptop given to the app); frame gutter 24 px |
| App, narrow | **720 px** reference (half a screen beside an editor); at 760 px or less the frame gutter narrows to 12 px |

## Density targets (app)

- At 800 px viewport height, the **Beacon shows at least 12 ranked rows** without scrolling, at both 1440 and 720 widths. This is asserted against the shipped stylesheet.
- A row is one line of `--text-md` on `--leading` (16 px) plus two 4 px row paddings plus one 1 px rule: 25 px, as the app ships it ([Observatory design decision](https://github.com/knowledgeislands/apps-observatory.local/blob/main/docs/decisions/PDR-KI-OBSERVA-002-observatory-design-language.md)). Any change to these is a change to the density model.
- Shell glyphs (tabs, subject column) cost **zero rows**: they are sized to the existing line height.

## Responsive rules

1. **No horizontal page scroll**, ever, at any width, in either dialect. The only sideways scroller is the app's instrument tab bar, inside its own width, with no scrollbar drawn and an edge fade only while that edge hides tabs.
2. **Tables never become cards.** At narrow widths the least load-bearing columns drop (declared per table), rank and subject survive, and cells wrap ([components.md](components.md)).
3. Maps scale inside their container; the container is covered by the no-horizontal-scroll test.
4. Touch targets are at least 44 × 44 px on the site. App controls follow the published control height (22 px in the app), because it is a pointer-first desktop tool.

## Site structure

The Voyage and the Atlas, the site's navigation and its pages, are specified in the site repository's [site interface guide](https://github.com/knowledgeislands/apps-knowledgeislands.info/blob/main/docs/guides/developer/site-interface.md).
