import { expect, test } from 'bun:test'
import { layerProblems } from './catalogue.ts'

const others = (pkg: string): string[] | undefined => (pkg === 'tessera' ? ['tessera-glyph'] : undefined)

test('layers: bare ids and package:id entries that resolve raise no problem', () => {
  expect(layerProblems(['a'], { one: ['a', 'tessera:tessera-glyph'] }, others)).toEqual([])
})

test('layers: an unresolved entry fails with a clear message', () => {
  expect(layerProblems(['a'], { one: ['missing'] }, others)).toEqual([
    'layer "one": "missing" is not a component of this package'
  ])
  expect(layerProblems(['a'], { one: ['tessera:nope'] }, others)).toEqual([
    'layer "one": "tessera:nope" is not a component of tessera'
  ])
  expect(layerProblems(['a'], { one: ['ghost:x'] }, others)).toEqual([
    'layer "one": "ghost:x" names package "ghost", which is not in this repository'
  ])
})
