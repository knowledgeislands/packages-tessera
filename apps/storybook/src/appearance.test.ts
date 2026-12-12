import { expect, test } from 'bun:test'
import { appearanceItems, applyAppearance, correctedAppearance } from './appearance.ts'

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

test('the toolbar offers System, Light and Dark when free, and only the fixed appearance when fixed', () => {
  expect(appearanceItems(undefined).map((i) => i.title)).toEqual(['System', 'Light', 'Dark'])
  expect(appearanceItems('dark')).toEqual([{ value: 'dark', title: 'Dark' }])
  expect(appearanceItems('light')).toEqual([{ value: 'light', title: 'Light' }])
})

test('a stale global the toolbar does not offer is corrected, and an offered one is left', () => {
  expect(correctedAppearance('light', 'dark')).toBe('dark')
  expect(correctedAppearance('', 'dark')).toBe('dark')
  expect(correctedAppearance('dark', 'dark')).toBeUndefined()
  expect(correctedAppearance('light', undefined)).toBeUndefined()
  expect(correctedAppearance('', undefined)).toBeUndefined()
  expect(correctedAppearance('sepia', undefined)).toBe('')
})
