/**
 * Renders an SVG string to PNG with Playwright's Chromium, for review images. Playwright is not a dependency of
 * this package: it is imported on demand, and `KI_CHROMIUM` may point at a Chromium binary.
 */
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

interface Chromium {
  launch(options: { executablePath?: string; args: string[]; env?: NodeJS.ProcessEnv }): Promise<{
    newPage(options: { viewport: { width: number; height: number }; deviceScaleFactor: number }): Promise<{
      setContent(html: string): Promise<void>
      screenshot(options: { omitBackground: boolean; fullPage: boolean }): Promise<Uint8Array>
    }>
    close(): Promise<void>
  }>
}

/**
 * The flags every Chromium this script starts takes. Software rendering (`--disable-gpu`) keeps repeated review images
 * identical. `--use-mock-keychain` keeps Chromium off the macOS login keychain: a run whose `HOME` is a stand-in has no
 * keychain there, and without the flag each launch raises a "Keychain Not Found" prompt on the screen. Never drop it;
 * `packages/boundaries/src/chrome-launch.test.ts` fails without it, and on a browser started anywhere but here.
 */
export const CHROMIUM_ARGS: readonly string[] = Object.freeze(['--disable-gpu', '--use-mock-keychain'])

/**
 * Prefix of the folder each launch gets for Chromium's own temporary files (its `TMPDIR`). Chromium makes a
 * `com.google.Chrome.XXXXXX` or `org.chromium.Chromium.XXXXXX` folder (its singleton lock link and socket) in its temp
 * folder at every start and can leave it behind, so without a folder of its own a launch could leave one in the shared
 * `$TMPDIR`. The prefix is short on purpose: the socket sits at `<folder>/<that folder>/SingletonSocket`, and a macOS
 * socket path must stay under 104 bytes, which a longer name under the per-user temp folder (`/var/folders/…/T`) would
 * pass.
 */
export const CHROMIUM_TEMP_PREFIX = 'tsc-'

/** Makes a fresh folder, directly in the system temp folder, for one launch's own temporary files. */
export function makeChromiumTemp(): string {
  return mkdtempSync(join(tmpdir(), CHROMIUM_TEMP_PREFIX))
}

/**
 * The environment for a Chromium whose temporary files go to `temp`. Chromium on macOS takes its temp folder from
 * `MAC_CHROMIUM_TMPDIR` and ignores `TMPDIR`; elsewhere it reads `TMPDIR`; so both are set.
 */
export function chromiumEnv(temp: string, base: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv {
  return { ...base, TMPDIR: temp, MAC_CHROMIUM_TMPDIR: temp }
}

/** Deletes a launch's temporary folder by its exact path, never by a pattern. Call it once that Chromium has exited. */
export function removeChromiumTemp(temp: string): void {
  rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
}

export async function rasterise(svg: string, out: string, scale = 1, background = 'transparent'): Promise<void> {
  const match = /<svg[^>]*\swidth="([\d.]+)"[^>]*\sheight="([\d.]+)"/.exec(svg)
  if (!match) throw new Error('SVG needs numeric width and height')
  const width = Math.ceil(Number(match[1]))
  const height = Math.ceil(Number(match[2]))
  const name = 'playwright'
  const { chromium } = (await import(name)) as { chromium: Chromium }
  const fallback = '/opt/pw-browsers/chromium-1194/chrome-linux/chrome'
  const executablePath = process.env['KI_CHROMIUM'] ?? (existsSync(fallback) ? fallback : undefined)
  // Removed once the browser has closed, whether the render succeeded or failed, and also when the launch itself fails.
  const temp = makeChromiumTemp()
  try {
    const browser = await chromium.launch({ executablePath, args: [...CHROMIUM_ARGS], env: chromiumEnv(temp) })
    try {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale })
      await page.setContent(
        `<!doctype html><html><head><style>html,body{margin:0;background:${background}}svg{display:block}</style></head><body>${svg}</body></html>`
      )
      const png = await page.screenshot({ omitBackground: background === 'transparent', fullPage: false })
      writeFileSync(out, png)
    } finally {
      await browser.close()
    }
  } finally {
    removeChromiumTemp(temp)
  }
}
