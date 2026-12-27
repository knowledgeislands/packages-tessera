import { expect, test } from 'bun:test'
import { renderCss } from 'tessera-tokens'
import { installTokenStyles, type StyleElement } from './tokens-style.ts'

test('the token stylesheet goes first in the head and holds the built token CSS', () => {
  const head: (StyleElement | string)[] = ['stage']
  const style = installTokenStyles({ dataset: {}, textContent: null } as StyleElement, {
    prepend: (node) => head.unshift(node)
  })
  expect(head).toEqual([style, 'stage'])
  expect(style).toEqual({ dataset: { tesseraTokens: '' }, textContent: renderCss() })
})
