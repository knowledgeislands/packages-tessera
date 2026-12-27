/**
 * Writes `packages/<name>/catalogue.json` for each Tessera package, from source and with no hand data, in the shape of
 * `docs/design/catalogue.schema.json` (`urn:ki:schema:toolkit-catalogue:1`, change 70 of cairn.apex).
 *
 *   bun scripts/catalogue.ts           writes every catalogue
 *   bun scripts/catalogue.ts --check   fails when a committed catalogue is stale or invalid, or the vendored schema
 *                                      differs from, or cannot be compared with, its canonical copy
 *
 * Each package's own test calls `catalogueProblems(name)`, so a stale catalogue fails in the suite that owns it.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import Ajv2020 from 'ajv/dist/2020.js'
import { iconNames, symbolPrefix } from '../packages/tessera-icons/src/index.ts'
import { symbols } from '../packages/tessera-symbols/src/index.ts'
import { lattice, tileSetSchema } from '../packages/tessera-tiles/src/index.ts'
import { appearances } from '../packages/tessera-tokens/src/index.ts'

const root = resolve(import.meta.dirname, '..')
const at = (...parts: string[]): string => join(root, ...parts)
const readJson = (path: string): any => JSON.parse(readFileSync(path, 'utf8'))

export const schemaPath = at('docs/design/catalogue.schema.json')
/** The canonical schema's path inside a ki-agent-backpack checkout. */
const canonicalRelative = 'skills/repository/ki-repo-packages/references/catalogue.schema.json'
/** Where the schema is canonical: the main branch of ki-agent-backpack, read from here when no checkout is to hand. */
export const canonicalSchemaUrl = `https://raw.githubusercontent.com/knowledgeislands/ki-agent-backpack/main/${canonicalRelative}`
/** A local checkout first (KI_AGENT_BACKPACK, else the one beside this repository), the raw URL otherwise. */
export const canonicalSchemaPath = resolve(
  process.env.KI_AGENT_BACKPACK ?? at('..', 'ki-agent-backpack'),
  canonicalRelative
)

/** The vendored packages, in the order the README lists them. */
export const packageNames = [
  'tessera-tokens',
  'tessera-icons',
  'tessera-symbols',
  'tessera-tiles',
  'tessera-hexmap',
  'tessera-assets',
  'tessera-elements'
] as const
export type PackageName = (typeof packageNames)[number]

/** The design boards each package's how-it-works documents are; every id must exist in `docs/design/_index.json`. */
const boards: Record<PackageName, readonly string[]> = {
  'tessera-tokens': ['spec-colour', 'spec-typography', 'spec-motion', 'spec-accessibility'],
  'tessera-icons': ['spec-iconography'],
  'tessera-symbols': ['spec-meaning', 'spec-glossary'],
  'tessera-tiles': ['spec-tiles-and-buildings', 'spec-hex-terrain-composition', 'spec-hex-terrain-mathematics'],
  'tessera-hexmap': ['spec-maps', 'spec-hex-terrain-mathematics'],
  'tessera-assets': ['spec-illustration'],
  'tessera-elements': ['design', 'spec-components', 'spec-layout']
}

/**
 * The concept each component is, by id (ki.tools change 23 section 4.10): lower-case kebab-case,
 * singular, naming the thing and never the kit or a variant; the same thing shares one word across Tessera, Stoa and
 * Atrium. The three hex map renderers are variants of one thing. A component with no entry here fails the build.
 */
const concepts: Record<string, string> = {
  'tessera-glyph': 'icon-glyph',
  'tessera-hexmap': 'hex-map',
  'render-flat-svg': 'hex-map',
  'render-archipelago-svg': 'hex-map'
}
const conceptPattern = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/

/** The concept of a component id, or an error naming the id that has none. */
const conceptOf = (id: string): string => {
  const concept = concepts[id]
  if (!concept || !conceptPattern.test(concept))
    throw new Error(`${id}: add a lower-case kebab-case concept to scripts/catalogue.ts`)
  return concept
}

const packageJson = (name: string): any => readJson(at('packages', name, 'package.json'))

/** The one version of the workspace packages; throws when they differ. The root `package.json` is never read. */
export function sharedVersion(): string {
  const versions = new Set(packageNames.map((name) => packageJson(name).version as string))
  if (versions.size !== 1) throw new Error(`the packages carry different versions: ${[...versions].join(', ')}`)
  return [...versions][0] as string
}

export function boardIds(): string[] {
  const index = readJson(at('docs/design/_index.json'))
  return index.pages.flatMap((page: any) => page.boards.map((board: any) => board.id as string))
}

const smallWords = new Set([
  'a',
  'an',
  'the',
  'and',
  'but',
  'for',
  'nor',
  'or',
  'so',
  'yet',
  'as',
  'at',
  'by',
  'in',
  'of',
  'off',
  'on',
  'per',
  'to',
  'up',
  'via'
])
/** Canon's Title Case for a page title: small words lower case unless first or last. */
const titleCase = (text: string): string => {
  const words = text.split(' ')
  return words
    .map((word, i) => {
      const bare = word.replace(/[^A-Za-z]/g, '').toLowerCase()
      const small = smallWords.has(bare) && i !== 0 && i !== words.length - 1
      return small ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1)
    })
    .join(' ')
}

const sentenceCase = (id: string): string => {
  const words = id.replace(/-/g, ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}
const kebab = (text: string): string =>
  text
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()

/** The first sentence of a doc comment, without Markdown links or backticks, for a summary of at most 280 characters. */
function summary(text: string): string {
  const plain = text
    .replace(/\s*\(\[[^\]]*\]\([^)]*\)\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/`/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  const first = /^.*?[.!?](?=\s|$)/.exec(plain)?.[0] ?? plain
  return first.length <= 280 ? first : `${first.slice(0, 277)}...`
}

interface Story {
  id: string
  title: string
  package: PackageName
  component?: string
  group: string
}

/** The Storybook stories, by their Component Story Format ids, each owned by one package. */
function stories(): Story[] {
  const dir = at('apps/storybook/stories')
  const found: Story[] = []
  // Sorted, because the order readdir returns differs between file systems and the catalogue must not.
  for (const file of readdirSync(dir)
    .filter((f) => f.endsWith('.stories.ts'))
    .sort()) {
    const source = readFileSync(join(dir, file), 'utf8')
    const title = /^\s+title: '([^']+)'/m.exec(source)?.[1]
    if (!title) continue
    const tag = /^\s+component: '(tessera-[a-z-]+)'/m.exec(source)?.[1]
    const base = file.replace('.stories.ts', '')
    const imported = [...source.matchAll(/^import \{(?!\s*type)[^}]*\} from '(tessera[a-z-]*)'/gm)].map((m) => m[1])
    const owner = tag
      ? 'tessera-elements'
      : (packageNames.find((name) => name === `tessera-${base}`) ??
        imported.find((name) => packageNames.includes(name as PackageName)))
    if (!owner || !packageNames.includes(owner as PackageName)) continue
    const group = title.split('/').pop() as string
    for (const match of source.matchAll(/^export const (\w+): (?:Story|StoryObj)[^=]*=\s*(.*)$/gm)) {
      const name = /^\{\s*name: '([^']+)'/.exec(match[2] as string)?.[1]
      found.push({
        id: `${kebab(title)}--${kebab(match[1] as string)}`,
        title: `${group}: ${titleCase(name ?? sentenceCase(kebab(match[1] as string)))}`,
        package: owner as PackageName,
        component: tag,
        group
      })
    }
  }
  return found
}

/** DTCG tokens, flattened to name and group; a `light` or `dark` segment becomes a value of the same token, written in the schema's `themes` field (the schema, vendored from the catalogue standard, still calls the key themes). */
function tokenItems(): any[] {
  const doc = readJson(at('packages/tessera-tokens/tokens.json'))
  const out = new Map<string, any>()
  const walk = (node: any, path: string[], type: string | undefined, appearance: string | undefined): void => {
    const t = node.$type ?? type
    if ('$value' in node) {
      const name = path.join('.')
      const item = out.get(name) ?? { name, group: path[0] }
      if (t) item.$type = t
      if (node.$description) item.$description = node.$description
      if (node.$extensions) item.$extensions = node.$extensions
      if (!appearance || appearance === appearances[0]) item.$value = node.$value
      else item.themes = { ...item.themes, [appearance]: node.$value }
      out.set(name, item)
      return
    }
    for (const [key, child] of Object.entries<any>(node)) {
      if (key.startsWith('$') || typeof child !== 'object') continue
      if ((appearances as readonly string[]).includes(key)) walk(child, path, t, key)
      else walk(child, [...path, key], t, appearance)
    }
  }
  walk({ ...doc, $description: undefined }, [], undefined, undefined)
  return [...out.values()]
}

type Status = 'stable' | 'experimental' | 'deprecated'

/** The first doc comment before each exported render function of a source file. */
function renderFunctions(file: string): { name: string; summary: string; status: Status }[] {
  const source = readFileSync(at(file), 'utf8')
  return [...source.matchAll(/\/\*\*((?:(?!\*\/)[\s\S])*?)\*\/\s*export function (render\w*Svg)\b/g)].map((m) => ({
    name: m[2] as string,
    summary: summary((m[1] as string).replace(/^\s*\* ?/gm, '')),
    status: /^\s*\* @deprecated\b/m.test(m[1] as string)
      ? 'deprecated'
      : /^\s*\* @experimental\b/m.test(m[1] as string)
        ? 'experimental'
        : 'stable'
  }))
}

export function build(name: PackageName): any {
  const manifest = packageJson(name)
  const repo = (readJson(at('package.json')).repository.url as string)
    .replace(/^git\+https:\/\/github\.com\//, '')
    .replace(/\.git$/, '')
  const catalogue: any = {
    $schema: '../../docs/design/catalogue.schema.json',
    'ki-document-type': 'toolkit-catalogue',
    catalogue: 1,
    package: {
      name,
      version: sharedVersion(),
      repository: repo,
      charter: manifest.description,
      siblings: packageNames.filter((other) => other !== name)
    }
  }
  let layers: Record<string, string[]> | undefined
  const all = stories()
  const own = all.filter((story) => story.package === name)

  if (name === 'tessera-elements') {
    const cem = readJson(at('packages/tessera-elements/custom-elements.json'))
    const components: any[] = []
    for (const mod of cem.modules)
      for (const decl of mod.declarations ?? []) {
        if (!decl.tagName) continue
        const story = all.find((s) => s.component === decl.tagName)
        components.push({
          id: decl.tagName,
          name: decl.name,
          concept: conceptOf(decl.tagName),
          kind: 'web-component',
          summary: summary(decl.description),
          status: decl.deprecated ? 'deprecated' : decl.experimental ? 'experimental' : 'stable',
          ...(story && { atomicLevel: atomicLevel(story) }),
          entry: { specifier: name, export: decl.name, tag: decl.tagName },
          customElements: { manifest: 'custom-elements.json', declaration: decl.name },
          elements: [decl.tagName],
          cssProperties: (decl.cssProperties ?? []).length,
          ...(story && { story: story.id })
        })
      }
    catalogue.components = components
    const byLevel: Record<string, string[]> = {}
    for (const c of components) {
      if (!c.atomicLevel) continue
      const key = `${c.atomicLevel}s`
      byLevel[key] = [...(byLevel[key] ?? []), c.id]
    }
    layers = byLevel
  }

  if (name === 'tessera-hexmap') {
    const unit = (fn: { name: string; summary: string; status: Status }): any => ({
      id: kebab(fn.name),
      name: fn.name,
      concept: conceptOf(kebab(fn.name)),
      kind: 'render-function',
      // The renderers behind the hexmap organism, so Wayfinder's Canon matrix places them.
      atomicLevel: 'organism',
      summary: fn.summary,
      status: fn.status,
      entry: { specifier: name, export: fn.name }
    })
    const flat = renderFunctions('packages/tessera-hexmap/src/render.ts').map(unit)
    const archipelago = renderFunctions('packages/tessera-hexmap/src/archipelago.ts').map(unit)
    catalogue.components = flat.concat(archipelago)
    layers = { render: flat.map((c) => c.id), archipelago: archipelago.map((c) => c.id) }
  }

  if (name === 'tessera-tokens') {
    catalogue.tokens = {
      files: [
        { path: 'tokens.json', format: 'dtcg', themes: [...appearances] },
        { path: 'dist/tokens.css', format: 'css', themes: [...appearances] },
        { path: 'dist/theme.css', format: 'css' },
        { path: 'dist/tokens.ts', format: 'ts' }
      ],
      items: tokenItems()
    }
  }

  if (name === 'tessera-icons') {
    const viewBox = /viewBox="([^"]+)"/.exec(
      readFileSync(at('packages/tessera-icons/svg', `${iconNames[0]}.svg`), 'utf8')
    )?.[1]
    catalogue.glyphs = {
      sets: [
        {
          id: 'icons',
          name: 'Line glyphs',
          kind: 'icon',
          source: 'svg',
          format: 'svg-folder',
          viewBox,
          size: Number(viewBox?.split(' ')[2]),
          names: 'src/icons.generated.ts',
          count: iconNames.length,
          prefix: symbolPrefix
        }
      ],
      items: iconNames.map((icon) => ({ id: icon, name: sentenceCase(icon), set: 'icons', source: `svg/${icon}.svg` }))
    }
  }

  if (name === 'tessera-symbols') {
    catalogue.glyphs = {
      sets: [
        { id: 'symbols', name: 'Symbol library', kind: 'symbol', source: 'src/symbols.ts', count: symbols.length }
      ],
      items: symbols.map((s) => ({
        id: s.id,
        name: s.name,
        set: 'symbols',
        status: s.status,
        meaning: s.meaning,
        category: s.category
      }))
    }
  }

  if (name === 'tessera-tiles') {
    const setsDir = at('packages/tessera-tiles/sets')
    catalogue.tiles = {
      contract: tileSetSchema,
      lattice: {
        width: lattice.width,
        top: lattice.top,
        canvas: [...lattice.canvas],
        anchor: [...lattice.anchor],
        rowStep: lattice.rowStep,
        oddRowOffset: lattice.oddRowOffset,
        unit: lattice.unit,
        plinth: lattice.plinth,
        maskOrder: [...lattice.maskOrder],
        shoulder: lattice.shoulder,
        shiftedRows: lattice.shiftedRows,
        neighbours: lattice.neighbours.map((n) => ({
          direction: n.direction,
          bit: n.bit,
          axial: [n.axial.q, n.axial.r],
          offset: {
            even: [n.offset.even.col, n.offset.even.row],
            odd: [n.offset.odd.col, n.offset.odd.row]
          }
        }))
      },
      sets: readdirSync(setsDir)
        .filter((dir) => existsSync(join(setsDir, dir, 'manifest.json')))
        .sort()
        .map((dir) => {
          const set = readJson(join(setsDir, dir, 'manifest.json'))
          return {
            id: set.id,
            name: set.name,
            manifest: `sets/${dir}/manifest.json`,
            kinds: [...new Set<string>(set.tiles.map((tile: any) => tile.kind))],
            count: set.tiles.length
          }
        })
    }
  }

  catalogue.howItWorks = {
    documents: boards[name].map((catalogueId) => ({ catalogue: catalogueId })),
    ...(layers && Object.keys(layers).length > 0 && { layers })
  }

  if (own.length > 0) {
    catalogue.demos = {
      items: own.map((story) => ({
        id: story.id.replace('--', '-'),
        title: story.title,
        ...(story.component && { components: [story.component] }),
        story: story.id
      }))
    }
  }
  return catalogue
}

const levels: Record<string, string> = {
  atoms: 'atom',
  molecules: 'molecule',
  organisms: 'organism',
  templates: 'template',
  pages: 'page'
}

/** The atomic level a story's title names: `Atoms/Glyph` is an atom. */
const atomicLevel = (story: Story): string | undefined => levels[story.id.split('-')[0] as string]

export const catalogueFile = (name: string): string => at('packages', name, 'catalogue.json')

const relativePaths = (catalogue: any, name: string): string[] => {
  const paths: string[] = []
  for (const file of catalogue.tokens?.files ?? []) paths.push(file.path)
  for (const set of catalogue.glyphs?.sets ?? []) paths.push(set.source, ...(set.names ? [set.names] : []))
  for (const item of catalogue.glyphs?.items ?? []) if (item.source) paths.push(item.source)
  for (const set of catalogue.tiles?.sets ?? []) paths.push(set.manifest)
  for (const component of catalogue.components ?? [])
    if (component.customElements?.manifest) paths.push(component.customElements.manifest)
  return paths.map((path) => join('packages', name, path))
}

/**
 * Why each `howItWorks.layers` entry fails to resolve (change 70 section 4.5). A bare id is one of the package's own
 * components; `<package>:<id>` names a component of another package, resolved against `others` (package name to its
 * component ids). An empty list means every entry resolves.
 */
export function layerProblems(
  own: readonly string[],
  layers: Record<string, string[]> | undefined,
  others: (pkg: string) => readonly string[] | undefined
): string[] {
  const problems: string[] = []
  for (const [layer, ids] of Object.entries(layers ?? {}))
    for (const id of ids) {
      const sep = id.indexOf(':')
      if (sep < 0) {
        if (!own.includes(id)) problems.push(`layer "${layer}": "${id}" is not a component of this package`)
        continue
      }
      const pkg = id.slice(0, sep)
      const unit = id.slice(sep + 1)
      const theirs = others(pkg)
      if (!theirs) problems.push(`layer "${layer}": "${id}" names package "${pkg}", which is not in this repository`)
      else if (!theirs.includes(unit)) problems.push(`layer "${layer}": "${id}" is not a component of ${pkg}`)
    }
  return problems
}

const siblingComponents = (pkg: string): string[] | undefined =>
  packageNames.includes(pkg as PackageName) && existsSync(catalogueFile(pkg))
    ? (readJson(catalogueFile(pkg)).components ?? []).map((c: any) => c.id as string)
    : undefined

/** Everything a package's drift test requires; an empty list means the catalogue is current and sound. */
export function catalogueProblems(name: PackageName): string[] {
  const problems: string[] = []
  const file = catalogueFile(name)
  if (!existsSync(file)) return [`packages/${name}/catalogue.json is missing; run bun run self:catalogue`]
  const committed = readJson(file)
  if (JSON.stringify(committed) !== JSON.stringify(build(name)))
    problems.push(`packages/${name}/catalogue.json is stale; run bun run self:catalogue`)

  const version = packageJson(name).version
  if (committed.package.version !== version)
    problems.push(`package.version ${committed.package.version} is not package.json's ${version}`)
  if (committed.package.version !== sharedVersion()) problems.push('package.version is not the shared version')

  const unique = (label: string, ids: string[]): void => {
    const seen = new Set<string>()
    for (const id of ids) {
      if (seen.has(id)) problems.push(`${label}: duplicate id ${id}`)
      seen.add(id)
    }
  }
  unique(
    'components',
    (committed.components ?? []).map((c: any) => c.id)
  )
  unique(
    'tokens.items',
    (committed.tokens?.items ?? []).map((t: any) => t.name)
  )
  unique(
    'glyphs.sets',
    (committed.glyphs?.sets ?? []).map((s: any) => s.id)
  )
  unique(
    'glyphs.items',
    (committed.glyphs?.items ?? []).map((g: any) => `${g.set}:${g.id}`)
  )
  unique(
    'tiles.sets',
    (committed.tiles?.sets ?? []).map((s: any) => s.id)
  )
  unique(
    'demos.items',
    (committed.demos?.items ?? []).map((d: any) => d.id)
  )

  for (const path of relativePaths(committed, name))
    if (!existsSync(at(path))) problems.push(`path does not resolve: ${path}`)
  const known = new Set(boardIds())
  for (const doc of committed.howItWorks?.documents ?? [])
    if (doc.catalogue && !known.has(doc.catalogue)) problems.push(`unknown board id: ${doc.catalogue}`)

  problems.push(
    ...layerProblems(
      (committed.components ?? []).map((c: any) => c.id as string),
      committed.howItWorks?.layers,
      siblingComponents
    )
  )

  const ajv = new Ajv2020({ strict: false, allErrors: true })
  for (const c of committed.components ?? [])
    if (!conceptPattern.test(c.concept ?? '')) problems.push(`components: ${c.id} has no kebab-case concept`)
  for (const g of committed.glyphs?.items ?? [])
    if ('concept' in g) problems.push(`glyphs.items: ${g.set}:${g.id} must not carry a concept`)
  const validate = ajv.compile(readJson(schemaPath))
  if (!validate(committed)) problems.push(`schema: ${JSON.stringify(validate.errors)}`)
  return problems
}

/** Reads the canonical schema: the local checkout when it has the file, else main on GitHub. Throws when neither answers. */
async function canonicalSchema(): Promise<{ text: string; from: string }> {
  if (existsSync(canonicalSchemaPath))
    return { text: readFileSync(canonicalSchemaPath, 'utf8'), from: canonicalSchemaPath }
  const response = await fetch(canonicalSchemaUrl)
  if (!response.ok) throw new Error(`${canonicalSchemaUrl}: HTTP ${response.status}`)
  return { text: await response.text(), from: canonicalSchemaUrl }
}

/** Compares the vendored schema with the canonical copy byte for byte; a missing or unreadable canonical copy is drift. */
export async function schemaDrift(): Promise<{ drifted: boolean; message?: string }> {
  try {
    const canonical = await canonicalSchema()
    if (readFileSync(schemaPath, 'utf8') === canonical.text) return { drifted: false }
    return { drifted: true, message: `docs/design/catalogue.schema.json differs from ${canonical.from}; re-vendor it` }
  } catch (error) {
    return {
      drifted: true,
      message: `cannot read the canonical catalogue schema (${(error as Error).message}); set KI_AGENT_BACKPACK to a checkout`
    }
  }
}

function write(): void {
  const files = packageNames.map((name) => {
    writeFileSync(catalogueFile(name), `${JSON.stringify(build(name), null, 2)}\n`)
    return catalogueFile(name)
  })
  execFileSync(at('node_modules/.bin/biome'), ['format', '--write', ...files], { stdio: 'ignore' })
  console.log(`catalogue: wrote ${files.length} catalogues`)
}

if (import.meta.main) {
  if (process.argv.includes('--check')) {
    let failed = false
    for (const name of packageNames) {
      const problems = catalogueProblems(name)
      for (const problem of problems) console.error(`${name}: ${problem}`)
      failed ||= problems.length > 0
    }
    const drift = await schemaDrift()
    if (drift.drifted) {
      console.error(`catalogue: ${drift.message}`)
      failed = true
    }
    process.exit(failed ? 1 : 0)
  }
  write()
}
