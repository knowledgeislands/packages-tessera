import { expect, test } from 'bun:test'
import { applyAppearance } from './appearance.ts'

test('a free palette follows the toolbar and sets no fixed marker', () => {
  const dataset: Record<string, string | undefined> = { appearanceFixed: 'dark' }
  applyAppearance(dataset, 'light', undefined)
  expect(dataset).toEqual({ appearance: 'light' })
  applyAppearance(dataset, '', undefined)
  expect(dataset).toEqual({})
})

test('a fixed palette wins over the toolbar and sets data-appearance-fixed', () => {
  const dataset: Record<string, string | undefined> = {}
  applyAppearance(dataset, 'light', 'dark')
  expect(dataset).toEqual({ appearance: 'dark', appearanceFixed: 'dark' })
})
