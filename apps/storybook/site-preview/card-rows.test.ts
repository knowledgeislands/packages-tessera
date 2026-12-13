import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Canon's page shell: cards in one row share one height, the tallest's. Each row below is a grid whose cards are its
// direct children, so a card is as tall as the row only while the grid stretches its items.
const rows: readonly [file: string, selector: string][] = [
  ['site-preview/assets/site.css', '.cards-4'],
  ['site-preview/assets/site.css', '.zone-row'],
  ['site-preview/assets/site.css', '.sym-grid'],
  ['src/stage.css', '.stage-grid']
]

function declarations(file: string, selector: string): string {
  const css = readFileSync(resolve(import.meta.dirname, '..', file), 'utf8')
  const start = css.indexOf(`\n${selector} {`)
  expect(start, `${selector} in ${file}`).toBeGreaterThan(-1)
  return css.slice(start, css.indexOf('}', start))
}

for (const [file, selector] of rows) {
  test(`${selector} is a grid whose cards stretch to the tallest in the row`, () => {
    const block = declarations(file, selector)
    expect(block).toContain('display: grid')
    expect(block).toContain('align-items: stretch')
  })
}
