/**
 * Writes the static demo boards the Cairn Wayfinder's Canon matrix shows, one self-contained HTML file per catalogue
 * unit, at `docs/design/design-system/demos/<package>/<unit id>.html` (CANON-BOARD, ki.tools change 23).
 *
 *   bun scripts/demo-boards.ts           writes every board
 *   bun scripts/demo-boards.ts --check   fails when a committed board is stale, missing, unexpected or breaks the rules
 *
 * A board is the unit's real markup in its default demo state (the story's own arguments) with the kit's own CSS
 * inlined in one `<style>`: no script, no network, no external font or image, at most 8 MB, drawn compactly for a
 * 180 px tall frame. It is generated from the kit's own render functions, so it cannot drift: the check regenerates it.
 * A web component that builds itself on load publishes the markup its shadow root renders, built here from the same
 * exported functions and stylesheet the element uses.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { iconGlyph, tesseraGlyphStyles, tesseraHexmapStyles } from '../packages/tessera-elements/src/index.ts'
import {
  type Archipelago,
  type IslandMap,
  layoutFlat,
  renderArchipelagoSvg,
  renderFlatLayers,
  renderFlatSvg
} from '../packages/tessera-hexmap/src/index.ts'
import { iconSvg } from '../packages/tessera-icons/src/index.ts'
import { tokens } from '../packages/tessera-tokens/src/index.ts'

const root = resolve(import.meta.dirname, '..')
const readJson = (path: string): any => JSON.parse(readFileSync(path, 'utf8'))
const arcadia = readJson(join(root, 'packages/tessera-hexmap/examples/arcadia.islandmap.json')) as IslandMap
const territory = readJson(
  join(root, 'packages/tessera-hexmap/examples/arcadia-territory.archipelago.json')
) as Archipelago

const demosDir = join(root, 'docs/design/design-system/demos')
/** The most a board may weigh (the Wayfinder's limit). */
const maxBytes = 8 * 1024 * 1024
/** The height of the frame a board must fit. */
const frame = 180
const pad = 6

interface Board {
  /** `<package>/<unit id>.html`, below `demosDir`. */
  readonly file: string
  readonly html: string
}

const escapeHtml = (text: string): string =>
  text.replace(/[&<>"]/g, (c) => `&${{ '&': 'amp', '<': 'lt', '>': 'gt', '"': 'quot' }[c]};`)

/** One board page: the kit's CSS, then the unit's markup, centred in a 180 px frame. */
function page(id: string, title: string, kitCss: string, body: string, boardCss = ''): string {
  const ground = `body { margin: 0; block-size: ${frame}px; overflow: hidden; display: flex; align-items: center; justify-content: center; box-sizing: border-box; padding: ${pad}px; background: ${tokens.core.parchment}; color: ${tokens.core.ink}; font-family: system-ui, sans-serif; }`
  return `${[
    '<!doctype html>',
    '<html lang="en-GB">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="tessera-demo-board" content="${escapeHtml(id)}">`,
    '<style>',
    kitCss.trim(),
    ground,
    boardCss.trim(),
    '</style>',
    '</head>',
    '<body>',
    body.trim(),
    '</body>',
    '</html>'
  ]
    .filter((line) => line !== '')
    .join('\n')}\n`
}

/** The element's host rules, as a class, because a board has no custom element to host them. */
const hostAsClass = (css: string, tag: string): string =>
  css.replaceAll(':host([hidden])', `.${tag}[hidden]`).replaceAll(':host', `.${tag}`)

const fit = `.fit { display: flex; align-items: center; justify-content: center; block-size: ${frame - 2 * pad}px; max-inline-size: 100%; }
.fit > svg { block-size: 100%; inline-size: auto; max-inline-size: 100%; }`

function boards(): Board[] {
  const out: Board[] = []

  // <tessera-glyph>: the story's default state, name lighthouse at 32 px, decorative.
  out.push({
    file: 'tessera-elements/tessera-glyph.html',
    html: page(
      'tessera-glyph',
      'tessera-glyph',
      hostAsClass(tesseraGlyphStyles, 'tessera-glyph'),
      `<span class="tessera-glyph" aria-hidden="true">${iconSvg('lighthouse', { size: 32 })}</span>`
    )
  })

  // <tessera-hexmap>: the Arcadia story at size 28, light. The chart is what the element draws in its shadow root;
  // its transparent keyboard hit-targets only answer to script, so they are left out.
  const layout = layoutFlat(arcadia, { size: 28, appearance: 'light', glyph: iconGlyph })
  out.push({
    file: 'tessera-elements/tessera-hexmap.html',
    html: page(
      'tessera-hexmap',
      'tessera-hexmap',
      hostAsClass(tesseraHexmapStyles, 'tessera-hexmap'),
      `<div class="tessera-hexmap fit"><svg xmlns="http://www.w3.org/2000/svg" viewBox="${layout.viewBox}" role="img" aria-label="${escapeHtml(layout.title)}"><g class="chart">${renderFlatLayers(layout)}</g></svg></div>`,
      fit
    )
  })

  // renderFlatSvg and renderArchipelagoSvg return a whole SVG: the boards hold it as it comes, scaled to the frame.
  // The islands' links are made inert (their `href` is dropped), so a board holds no address and never navigates.
  const fitted = (svg: string): string =>
    `<div class="fit">${svg
      .replace(/(<a [^>]*?) href="[^"]*"/g, '$1')
      .replace(/^<svg /, '<svg preserveAspectRatio="xMidYMid meet" ')
      .replace(/ (width|height)="[^"]*"/g, '')}</div>`
  out.push({
    file: 'tessera-hexmap/render-flat-svg.html',
    html: page('render-flat-svg', 'renderFlatSvg', '', fitted(renderFlatSvg(arcadia, { glyph: iconGlyph })), fit)
  })
  out.push({
    file: 'tessera-hexmap/render-archipelago-svg.html',
    html: page(
      'render-archipelago-svg',
      'renderArchipelagoSvg',
      '',
      fitted(renderArchipelagoSvg(territory, { appearance: 'light', spacing: 4, aspect: 1, glyph: iconGlyph })),
      fit
    )
  })
  return out
}

/** Why a board breaks the rules, or none. */
function boardProblems({ file, html }: Board): string[] {
  const problems: string[] = []
  if (Buffer.byteLength(html) > maxBytes) problems.push(`${file}: over 8 MB`)
  if (/<script|<iframe|<link|<object|<embed|\son[a-z]+\s*=|javascript:/i.test(html))
    problems.push(`${file}: holds script or an external reference`)
  const web = html.replaceAll('xmlns="http://www.w3.org/2000/svg"', '').match(/(?:https?:)?\/\/[^\s"')]+/g)
  if (web) problems.push(`${file}: reaches the network (${web[0]})`)
  if (/(?:src|href)=["'](?!data:|#)/i.test(html) || /url\((?!["']?(?:data:|#))/i.test(html))
    problems.push(`${file}: external font or image`)
  return problems
}

const listFiles = (dir: string): string[] =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? listFiles(join(dir, e.name)) : [relative(demosDir, join(dir, e.name))]
      )
    : []

/** Every way the committed boards differ from the generated ones; empty when they agree. */
function drift(): string[] {
  const made = boards()
  const problems = made.flatMap(boardProblems)
  for (const { file, html } of made) {
    const path = join(demosDir, file)
    if (!existsSync(path)) problems.push(`${file}: missing; run bun run self:demos`)
    else if (readFileSync(path, 'utf8') !== html) problems.push(`${file}: stale; run bun run self:demos`)
  }
  const expected = new Set(made.map((b) => b.file))
  for (const file of listFiles(demosDir)) if (!expected.has(file)) problems.push(`${file}: no catalogue unit makes it`)
  return problems
}

if (import.meta.main) {
  if (process.argv.includes('--check')) {
    const problems = drift()
    if (problems.length > 0) {
      console.error(problems.join('\n'))
      process.exit(1)
    }
    console.log(`demo boards: ${boards().length} current`)
  } else {
    const made = boards()
    const bad = made.flatMap(boardProblems)
    if (bad.length > 0) {
      console.error(bad.join('\n'))
      process.exit(1)
    }
    for (const file of listFiles(demosDir)) rmSync(join(demosDir, file))
    for (const { file, html } of made) {
      mkdirSync(dirname(join(demosDir, file)), { recursive: true })
      writeFileSync(join(demosDir, file), html)
    }
    console.log(`demo boards: wrote ${made.length}`)
  }
}
