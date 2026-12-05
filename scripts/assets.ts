/**
 * Writes the files of `packages/tessera-assets`, Tessera's own brand art, from their sources in this repository.
 *
 *   bun scripts/assets.ts           writes the copies
 *   bun scripts/assets.ts --check   fails when a copy is not what its source gives
 *
 * The plate is the block between the `arcadia` markers in the site preview's `index.html`; the other files are
 * copied byte for byte. Edit a source, never a copy.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const preview = 'apps/storybook/site-preview'
const layer = 'packages/tessera-assets'

export const PLATE_START = '<!-- arcadia:start -->'
export const PLATE_END = '<!-- arcadia:end -->'

/** The markup between the preview's `arcadia` markers: the one `<svg>` of the daylight plate. */
export function extractPlate(html: string): string {
  const start = html.indexOf(PLATE_START)
  const end = html.indexOf(PLATE_END)
  if (start === -1 || end === -1 || end < start) throw new Error('the arcadia plate markers were not found')
  const svg = html.slice(start + PLATE_START.length, end).trim()
  if (!svg.startsWith('<svg') || !svg.endsWith('</svg>')) throw new Error('the arcadia plate is not one <svg>')
  return `${svg}\n`
}

const copies: Record<string, string> = {
  'art/arcadia.png': 'docs/briefs/references/arcadia.png',
  'brand/logo-roundel.png': `${preview}/assets/logo-roundel.png`,
  'brand/favicon.png': `${preview}/assets/favicon.png`,
  'preview/hero-arcadia.svg': `${preview}/hero-arcadia.svg`
}

const expected = (): Map<string, Buffer> => {
  const files = new Map<string, Buffer>()
  for (const [target, source] of Object.entries(copies)) files.set(target, readFileSync(resolve(root, source)))
  files.set(
    'preview/arcadia-plate.svg',
    Buffer.from(extractPlate(readFileSync(resolve(root, preview, 'index.html'), 'utf8')))
  )
  return files
}

if (import.meta.main) {
  const check = process.argv.includes('--check')
  const stale: string[] = []
  for (const [target, content] of expected()) {
    const path = resolve(root, layer, target)
    let current: Buffer | undefined
    try {
      current = readFileSync(path)
    } catch {
      current = undefined
    }
    if (current?.equals(content)) continue
    stale.push(target)
    if (!check) writeFileSync(path, content)
  }
  if (check && stale.length) {
    console.error(`${layer} is stale: ${stale.join(', ')}. Run \`bun scripts/assets.ts\`.`)
    process.exit(1)
  }
  console.log(check ? `${layer} matches its sources` : `${layer}: wrote ${stale.length} file(s)`)
}
