import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { expect, test } from 'vitest'

/**
 * Source scan (clean-up rule: a test or tool removes the temporary folders it makes, by their exact paths). No file in
 * the repository's test, source, script or tooling folders makes a temp folder or a Chrome profile except through
 * `scripts/temp-dir.ts` (`tempDir`, removed on exit and on a signal) or through an owner that removes the
 * exact folder it made. The helper lives in the root `scripts/` folder, never vendored: the vendored `tooling/` trees are identical in
 * every package, so they stay owners (each removes its own `base` or `tmp`) rather than ship a helper.
 */
const root = resolve(import.meta.dirname, '../../..')
const OWNERS: Record<string, RegExp[]> = {
  'scripts/temp-dir.ts': [/process\.on\('exit', removeAllTempDirs\)/, /rmSync\(dir, \{ recursive/],
  'scripts/manifest.ts': [/rmSync\(scratch, \{ recursive/],
  'packages/tessera-tiles/scripts/rasterise.ts': [/rmSync\(temp, \{ recursive/]
}
for (const name of readdirSync(join(root, 'packages'))) {
  if (!name.startsWith('tessera')) continue
  OWNERS[`packages/${name}/tooling/tessera.ts`] = [/rmSync\(tmp, \{ recursive/]
  OWNERS[`packages/${name}/tooling/tooling.test.ts`] = [/rmSync\(base, \{ recursive/]
}
const SELF = 'packages/boundaries/src/scan-temp-dirs.test.ts'

function sources(dir: string): string[] {
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist') continue
    const path = join(dir, name)
    if (statSync(path).isDirectory()) out.push(...sources(path))
    else if (/\.(ts|js|mjs)$/.test(name)) out.push(path)
  }
  return out
}

const TOP = ['scripts', 'apps/storybook', 'docs/design-review/generators']
const packageTops = readdirSync(join(root, 'packages')).flatMap((name) =>
  ['src', 'test', 'tests', 'scripts', 'tooling'].map((sub) => `packages/${name}/${sub}`)
)
const tops = [...TOP, ...packageTops].filter((d) => {
  try {
    return statSync(join(root, d)).isDirectory()
  } catch {
    return false
  }
})
const files = tops.flatMap((d) => sources(join(root, d))).filter((f) => relative(root, f) !== SELF)
const rels = files.map((f) => relative(root, f))
const text = (rel: string) => readFileSync(join(root, rel), 'utf8')
const body = (rel: string) => text(rel).replace(/^import .*$/gm, '')

test('the scan sees the test, source, script and tooling files', () => {
  expect(files.length).toBeGreaterThan(50)
})

test('no file makes a temp folder except through tempDir or an owner that removes its own', () => {
  expect(rels.filter((rel) => !(rel in OWNERS) && /\bmkdtemp(Sync)?\b/.test(body(rel)))).toEqual([])
})

test('a file that names a Chrome profile makes its folder with tempDir', () => {
  const found = rels
    .filter((rel) => !(rel in OWNERS) && /--user-data-dir/.test(body(rel)))
    .filter((rel) => !/\btempDir\(/.test(text(rel)))
  expect(found).toEqual([])
})

test('each owner removes the exact folder it made', () => {
  for (const [rel, needs] of Object.entries(OWNERS))
    for (const re of needs) expect([rel, re.test(text(rel))]).toEqual([rel, true])
})

test('every file that uses tempDir imports it from the one helper', () => {
  const bad = rels
    .filter((rel) => !(rel in OWNERS))
    .filter((rel) => /\btempDir\(/.test(text(rel)) && !/from '(\.\.?\/)+(scripts\/)?temp-dir\.ts'/.test(text(rel)))
  expect(bad).toEqual([])
})
