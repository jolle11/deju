import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { PUBLIC_LOCALES, PUBLIC_SUBPATHS } from './public-pages'
import { ogImagePath } from './seo'

test('plan pages get their own image and the rest share the home one', () => {
  expect(ogImagePath('es', '/plans/18-6')).toBe('/og/es/18-6.png')
  expect(ogImagePath('ca', '/plans')).toBe('/og/ca/home.png')
  expect(ogImagePath('en', '')).toBe('/og/en/home.png')
})

test('every public page has a generated Open Graph image', () => {
  const missing = PUBLIC_LOCALES.flatMap((l) =>
    PUBLIC_SUBPATHS.map((p) => ogImagePath(l, p)),
  ).filter((path) => !existsSync(`public${path}`))
  expect(missing).toEqual([])
})
