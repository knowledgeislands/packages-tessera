import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { expect, test } from 'vitest'

/**
 * Source scan (one way to start a browser): the only browser Tessera starts is the Chromium `rasterise` launches through
 * Playwright in `packages/tessera-tiles/scripts/rasterise.ts`, with `CHROMIUM_ARGS`, which carry `--use-mock-keychain`.
 * Without that flag a Chromium started under a stand-in `HOME` finds no login keychain and raises a macOS "Keychain Not
 * Found" prompt on the screen, once per launch. A file anywhere else that starts Chrome or drives a browser fails here
 * by name.
 */
const root = resolve(import.meta.dirname, '../../..')
const LAUNCHER = 'packages/tessera-tiles/scripts/rasterise.ts'
const SELF = 'packages/boundaries/src/chrome-launch.test.ts'
/** Checks that name a launch flag only to look for it in other files. */
const SCANS = ['packages/boundaries/src/scan-temp-dirs.test.ts']

/** What only the launcher may say. */
const LAUNCH_SIGNS: [string, RegExp][] = [
  ['Chrome program path', /Google Chrome\.app|chrome-headless-shell|chrome-linux\/chrome/],
  ['headless flag', /--headless\b/],
  ['profile flag', /--user-data-(dir)\b/],
  ['DevTools flag', /--remote-debugging-(pipe|port)\b/],
  ['process started with chrome', /\b(spawn|spawnSync|execFile|execFileSync|exec|execSync)\(\s*(chrome|chromium)\b/],
  ['Bun process started with chrome', /\bBun\.spawn(Sync)?\(\s*\[\s*(chrome|chromium)\b/],
  ['browser launch', /\b(chromium|firefox|webkit|puppeteer)\.launch(Persistent(Context)?)?\(/],
  [
    'browser driver',
    /['"](puppeteer|puppeteer-core|playwright|playwright-core|chrome-launcher|selenium-webdriver|webdriverio)['"]/
  ]
]

function sources(dir: string): string[] {
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || name === 'storybook-static') continue
    const path = join(dir, name)
    if (statSync(path).isDirectory()) out.push(...sources(path))
    else if (/\.(ts|tsx|js|mjs|cjs|sh)$/.test(name)) out.push(path)
  }
  return out
}

const TOP = ['scripts', 'apps', 'docs/design-review/generators']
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
const rels = tops
  .flatMap((d) => sources(join(root, d)))
  .map((f) => relative(root, f))
  .filter((rel) => rel !== SELF)
const text = (rel: string) => readFileSync(join(root, rel), 'utf8')

test('the scan sees the launcher and the scripts that call it', () => {
  expect(rels).toContain(LAUNCHER)
  expect(rels).toContain('packages/tessera-tiles/scripts/contact-sheet.ts')
  expect(rels).toContain('scripts/demo-boards.ts')
})

test('every Chromium the launcher starts carries --use-mock-keychain', async () => {
  // Loaded by computed path, so the boundary graph sees no import from this package into an artwork command.
  const { CHROMIUM_ARGS } = (await import(join(root, LAUNCHER))) as { CHROMIUM_ARGS: readonly string[] }
  expect(CHROMIUM_ARGS).toContain('--use-mock-keychain')
  const calls = [...text(LAUNCHER).matchAll(/\bchromium\.launch\(([^)]*)\)/g)].map((m) => m[1])
  expect(calls).toEqual(['{ executablePath, args: [...CHROMIUM_ARGS] }'])
})

test('no file starts a browser except through the launcher', () => {
  const found = rels
    .filter((rel) => rel !== LAUNCHER && !SCANS.includes(rel))
    .flatMap((rel) => {
      const body = text(rel)
      return LAUNCH_SIGNS.filter(([, re]) => re.test(body)).map(([sign]) => `${rel}: ${sign}`)
    })
  expect(found).toEqual([])
})
