import { describe, expect, spyOn, test } from 'bun:test'
import { buildBoards, clearObservatoryRow, observatoryGap, readDecision, staleBoards } from './build-boards.ts'

const built = buildBoards()
const boards = [...built].filter(([file]) => file.endsWith('.dc.html'))
const canvas = JSON.parse(built.get('canvas.json') ?? '{}') as { boards: Record<string, { h: number }> }

const voids = new Set(['img', 'input', 'br', 'meta', 'link', 'line', 'rect', 'circle', 'path', 'polygon', 'polyline'])

/** The board's markup inside `<x-dc>`, its logic script and its declared preview size. */
function parts(html: string): { markup: string; script: string; preview: { width: number; height: number } } {
  const markup = /<x-dc>([\s\S]*?)<\/x-dc>/.exec(html)?.[1] ?? ''
  const script = /<script type="text\/x-dc" data-dc-script data-props='([^']*)'>([\s\S]*?)<\/script>/.exec(html)
  const props = JSON.parse(script?.[1] ?? '{}') as { $preview: { width: number; height: number } }
  return { markup, script: script?.[2] ?? '', preview: props.$preview }
}

/**
 * The holes of a board's markup that name a field its render values lack. A hole resolves against the loop that
 * lexically encloses it: each `<sc-for>` binds its variable to the first row of its list, so a loop variable reused by
 * two loops never lets one loop's empty list excuse a missing field in the other. A loop whose list is empty renders no
 * row, so the holes inside it have nothing to check and are skipped.
 */
export function unresolvedHoles(markup: string, values: Record<string, unknown>): string[] {
  const EMPTY = Symbol('empty loop')
  const stack: { name: string; row: unknown }[] = []
  const walk = (start: unknown, rest: string[]): unknown => {
    let base = start
    for (const key of rest) {
      if (base === null || base === undefined) return base
      base = (base as Record<string, unknown>)[key]
    }
    return base
  }
  const resolve = (path: string): unknown => {
    const [head = '', ...rest] = path.split('.')
    const scope = stack.findLast((s) => s.name === head)
    if (scope === undefined) return walk(values[head], rest)
    return scope.row === EMPTY ? EMPTY : walk(scope.row, rest)
  }
  const missing = new Set<string>()
  for (const m of markup.matchAll(
    /<sc-for list="\{\{\s*([\w.]+)\s*\}\}" as="(\w+)"|<\/sc-for>|\{\{\s*([\w.]+)\s*\}\}/g
  )) {
    if (m[0] === '</sc-for>') stack.pop()
    else if (m[1] !== undefined) {
      const list = resolve(m[1])
      const row = list === EMPTY ? EMPTY : Array.isArray(list) ? (list.length === 0 ? EMPTY : list[0]) : undefined
      if (row === undefined) missing.add(m[1])
      stack.push({ name: m[2] ?? '', row })
    } else if (m[3] !== undefined && resolve(m[3]) === undefined) missing.add(m[3])
  }
  return [...missing]
}

describe('design review boards', () => {
  test('the committed boards match what the generator builds from the sources', () => {
    // A failure here means a source changed without the boards being rebuilt: run `bun run self:boards`.
    expect(staleBoards(built)).toEqual([])
  })

  test('the generator is deterministic', () => {
    expect(buildBoards()).toEqual(built)
  })

  for (const [file, html] of boards) {
    describe(file, () => {
      const { markup, script, preview } = parts(html)

      test('keeps the Design Component shell', () => {
        expect(html).toContain('<script src="./support.js"></script>')
        expect(markup.trimStart().startsWith('<helmet>')).toBe(true)
        expect(script).toContain('class Component extends DCLogic')
        expect(script).toContain('renderVals()')
        expect(script).not.toContain('innerHTML')
      })

      test('has a fixed root that matches its canvas entry', () => {
        const root = /<\/helmet>\s*<div style="([^"]*)"/.exec(markup)?.[1] ?? ''
        const height = Number(/height:\s*(\d+)px/.exec(root)?.[1])
        expect(root).toMatch(/width:\s*1440px/)
        expect(height).toBe(preview.height)
        expect(canvas.boards[file]?.h).toBe(height)
      })

      test('balances its tags', () => {
        const stack: string[] = []
        for (const tag of markup.replace(/<!--[\s\S]*?-->/g, '').match(/<\/?[a-zA-Z][\w-]*[^>]*>/g) ?? []) {
          const name = (/<\/?([a-zA-Z][\w-]*)/.exec(tag)?.[1] ?? '').toLowerCase()
          if (tag.endsWith('/>') || voids.has(name)) continue
          if (tag.startsWith('</')) expect(`${stack.pop()} closed by ${name}`).toBe(`${name} closed by ${name}`)
          else stack.push(name)
        }
        expect(stack).toEqual([])
      })

      test('uses dotted lookups only, and every hole resolves on first render', () => {
        const holes = [...markup.matchAll(/\{\{\s*([^}]*?)\s*\}\}/g)].map((m) => m[1] ?? '')
        expect(holes.filter((hole) => !/^[\w.]+$/.test(hole))).toEqual([])
        class DCLogic {
          state: Record<string, unknown> = {}
          readonly props: unknown
          constructor(props: unknown) {
            this.props = props
          }
          setState(next: Record<string, unknown>): void {
            this.state = { ...this.state, ...next }
          }
        }
        const Component = new Function('DCLogic', `${script}; return Component;`)(DCLogic)
        const values = new Component(preview).renderVals() as Record<string, unknown>
        expect(unresolvedHoles(markup, values)).toEqual([])
      })
    })
  }
})

describe('unresolvedHoles', () => {
  const rows = '<sc-for list="{{populated}}" as="fact">{{fact.present}} {{fact.missing}}</sc-for>'
  const empty = '<sc-for list="{{empty}}" as="fact">{{fact.present}} {{fact.missing}}</sc-for>'

  test('an empty loop sharing a variable name never excuses a missing field in a populated one', () => {
    const values = { populated: [{ present: 1 }], empty: [] }
    expect(unresolvedHoles(`${empty}${rows}`, values)).toEqual(['fact.missing'])
    expect(unresolvedHoles(`${rows}${empty}`, values)).toEqual(['fact.missing'])
  })

  test('an empty loop is skipped, and the populated loop sharing its name is still checked', () => {
    const values = { populated: [{ present: 1, missing: 2 }], empty: [] }
    expect(unresolvedHoles(`${empty}${rows}`, values)).toEqual([])
  })

  test('a field renamed in the template is reported, and a nested loop resolves against its parent row', () => {
    const nested =
      '<sc-for list="{{r}}" as="r"><sc-for list="{{r.facts}}" as="fact">{{fact.k}} {{fact.zz}}</sc-for></sc-for>'
    expect(unresolvedHoles(nested, { r: [{ facts: [{ k: 1 }] }] })).toEqual(['fact.zz'])
    expect(unresolvedHoles(nested, { r: [{ facts: [] }] })).toEqual([])
    expect(unresolvedHoles('{{nope}}', {})).toEqual(['nope'])
  })
})

describe('clearObservatoryRow', () => {
  const canvasWith = (obsY: number) => ({
    boards: {
      DsOverview: { x: 0, y: 0, h: 1000 },
      DsDecisions: { x: 0, y: 1200, h: 2000 },
      ObsShell: { x: 0, y: obsY, h: 900 },
      ObsMap: { x: 0, y: obsY + 1400, h: 900 }
    },
    notes: { dstitle: { y: -300 }, obstitle: { y: obsY - 300 } }
  })

  test('moves the whole Observatory row and its title down together when a Ds board grows into it', () => {
    const moved = clearObservatoryRow(canvasWith(3000))
    const line = 1200 + 2000 + observatoryGap
    expect(moved.boards.ObsShell.y).toBe(line)
    expect(moved.boards.ObsMap.y).toBe(line + 1400)
    expect(moved.notes.obstitle.y).toBe(line - 300)
    expect(moved.notes.dstitle.y).toBe(-300)
    expect(moved.boards.DsDecisions.y).toBe(1200)
  })

  test('leaves a row that is already clear exactly where it is', () => {
    expect(clearObservatoryRow(canvasWith(9000))).toEqual(canvasWith(9000))
  })

  test('the committed canvas keeps the Observatory row clear of every Ds board', () => {
    const all = JSON.parse(built.get('canvas.json') ?? '{}') as {
      boards: Record<string, { y: number; h: number }>
    }
    const entries = Object.entries(all.boards)
    const dsBottom = Math.max(...entries.filter(([f]) => f.startsWith('Ds')).map(([, b]) => b.y + b.h))
    const obsTop = Math.min(...entries.filter(([f]) => f.startsWith('Obs')).map(([, b]) => b.y))
    expect(obsTop).toBeGreaterThanOrEqual(dsBottom + observatoryGap)
  })
})

describe('readDecision', () => {
  const record = (front: string): string =>
    `---\n${front}\n---\n\n# Title\n\n## Decision\n\n**Read the current shape.** Nothing else.\n`

  test('reads ki-id and ki-decision-type, with title and date unprefixed', () => {
    const md = record(
      "ki-id: GDR-KI-DESIGN-042\ntitle: 'The current shape'\ndate: 2026-12-02\nki-status: current\nki-decision-type: governance"
    )
    expect(readDecision('GDR-KI-DESIGN-042-the-current-shape.md', md)).toEqual({
      id: 'GDR-KI-DESIGN-042',
      n: '042',
      title: 'The current shape',
      summary: 'Read the current shape.',
      decision: 'Read the current shape. Nothing else.',
      date: '2026-12-02',
      type: 'governance',
      path: 'docs/decisions/GDR-KI-DESIGN-042-the-current-shape.md'
    })
  })

  test('warns and skips a record in the old shape rather than failing', () => {
    const warn = spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const md = record(
        "id: GDR-KI-DESIGN-042\ntitle: 'The old shape'\ndate: 2026-10-18\nstatus: current\ndecision_type: governance"
      )
      expect(readDecision('GDR-KI-DESIGN-042-the-old-shape.md', md)).toBeUndefined()
      expect(warn).toHaveBeenCalledWith(
        'build-boards: skipping GDR-KI-DESIGN-042-the-old-shape.md, which has no ki-id or ki-decision-type'
      )
    } finally {
      warn.mockRestore()
    }
  })
})
