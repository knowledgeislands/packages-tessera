import { expect, test } from 'bun:test'
import { withFixed } from './fixed.ts'

const page = '<!doctype html>\n<html lang="en-GB" data-appearance="light">\n<body></body>'

test('a free palette keeps light and sets no fixed marker', () => {
  expect(withFixed(page, undefined)).toBe(page)
})

test('a fixed palette pins the appearance and sets data-appearance-fixed, once', () => {
  const out = withFixed(withFixed(page, 'dark'), 'dark')
  expect(out).toContain('<html lang="en-GB" data-appearance="dark" data-appearance-fixed="dark">')
  expect(out.match(/data-appearance-fixed/g)).toHaveLength(1)
})
