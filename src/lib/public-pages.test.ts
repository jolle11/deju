import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { PUBLIC_LOCALES } from './public-pages'

test('the service worker skips the public pages of every language', () => {
  const sw = readFileSync('public/sw.js', 'utf8')
  const locales = sw.match(/PUBLIC_PATH = \/\^\\\/\(([a-z|]+)\)/)?.[1].split('|')
  expect(locales).toEqual([...PUBLIC_LOCALES])
})
