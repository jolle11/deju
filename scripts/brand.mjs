/**
 * Generates every brand image in public/ (icons, notification badge, Open Graph).
 * Only needed when the logo, plans or public languages change; the output is committed.
 *
 *   CHROMIUM=/path/to/chromium node scripts/brand.mjs
 *
 * Keep the mark in sync with src/components/logo.tsx.
 */
import { execFile } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { promisify } from 'node:util'
import { PLANS } from '../src/lib/plans.ts'
import { PUBLIC_LOCALES } from '../src/lib/public-pages.ts'

const chromium = process.env.CHROMIUM
if (!chromium) throw new Error('Set CHROMIUM to a Chromium or Chrome executable')

const root = fileURLToPath(new URL('..', import.meta.url))
const out = join(root, 'public')
const tmp = mkdtempSync(join(tmpdir(), 'deju-brand-'))

const YELLOW = '#ffc83a'
const GREEN = '#17352c'
const RED = '#ee4a2c'

const mark = (bowl = GREEN, food = RED) =>
  `<path fill="${bowl}" d="M104 250H408a16 16 0 0 1 16 16a168 168 0 0 1-336 0a16 16 0 0 1 16-16Z"/><circle cx="256" cy="146" r="66" fill="${food}"/>`

const svg = (content, { radius = 0, scale = 1, background = YELLOW } = {}) => {
  const offset = 256 - 256 * scale
  const group =
    scale === 1 ? content : `<g transform="translate(${offset} ${offset}) scale(${scale})">${content}</g>`
  const rect = background
    ? `<rect width="512" height="512"${radius ? ` rx="${radius}"` : ''} fill="${background}"/>`
    : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${rect}${group}</svg>\n`
}

/** Tagline, and what follows "18 h" / "6 h" on the plan images. */
const COPY = {
  es: ['Ayuno<br>intermitente', 'de ayuno', 'para comer'],
  ca: ['Dejuni<br>intermitent', 'de dejuni', 'per menjar'],
  en: ['Intermittent<br>fasting', 'fasting', 'eating'],
  fr: ['Jeûne<br>intermittent', 'de jeûne', 'pour manger'],
  de: ['Intervall-<br>fasten', 'Fasten', 'Essen'],
  pt: ['Jejum<br>intermitente', 'de jejum', 'para comer'],
  nl: ['Intermittent<br>fasting', 'vasten', 'eten'],
  it: ['Digiuno<br>intermittente', 'di digiuno', 'per mangiare'],
  gl: ['Xexún<br>intermitente', 'de xexún', 'para comer'],
  eu: ['Barau<br>intermitentea', 'barau', 'jateko'],
}

const font = (path) => pathToFileURL(join(root, 'node_modules/@fontsource-variable', path)).href
const page = (body) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Display;src:url(${font('bricolage-grotesque/files/bricolage-grotesque-latin-standard-normal.woff2')});font-weight:200 800;font-stretch:75% 100%}
@font-face{font-family:Body;src:url(${font('manrope/files/manrope-latin-wght-normal.woff2')});font-weight:200 800}
body{margin:0;overflow:hidden}body>svg{display:block;width:100vw;height:100vh}
.og{position:relative;width:1200px;height:630px;overflow:hidden;background:${YELLOW};color:${GREEN};font:700 44px/1.2 Body;letter-spacing:-.02em}
.og>*{position:absolute}.og svg{width:1240px;left:-20px;top:-262px}
.left{left:72px;top:64px}.right{right:72px;top:64px;text-align:right}
.name{left:0;width:100%;top:366px;text-align:center;font:800 220px/1 Display;letter-spacing:-.05em;color:${YELLOW}}
.plan{top:352px;letter-spacing:-.03em}.brand{left:0;width:100%;top:566px;text-align:center;font:800 44px/1 Display;letter-spacing:-.03em;color:${YELLOW}}
</style>${body}`

const run = promisify(execFile)
const jobs = []
const shot = (html, file, width, height = width) => jobs.push({ html, file, width, height })

async function render({ html, file, width, height }) {
  const id = file.replaceAll('/', '-')
  const source = join(tmp, `${id}.html`)
  writeFileSync(source, page(html))
  await run(
    chromium,
    [
      '--headless',
      `--user-data-dir=${join(tmp, id)}`,
      '--no-sandbox',
      '--hide-scrollbars',
      '--allow-file-access-from-files',
      '--force-device-scale-factor=1',
      '--default-background-color=00000000',
      '--virtual-time-budget=2000',
      `--window-size=${width},${height}`,
      `--screenshot=${join(out, file)}`,
      pathToFileURL(source).href,
    ],
    { timeout: 30_000 },
  )
}

const og = (name, left, right, plan = false) =>
  `<div class="og">${svg(mark(), { background: null })}<div class="left">${left}</div><div class="right">${right}</div><div class="name${plan ? ' plan' : ''}">${name}</div>${plan ? '<div class="brand">Deju</div>' : ''}</div>`

try {
  const icon = svg(mark(), { radius: 112 })
  writeFileSync(join(out, 'icon.svg'), icon)
  shot(icon, 'icon-192.png', 192)
  shot(icon, 'icon-512.png', 512)
  shot(svg(mark()), 'apple-touch-icon.png', 180)
  shot(svg(mark(), { scale: 0.84 }), 'icon-maskable-512.png', 512)
  // Android only uses the alpha channel of the badge.
  shot(svg(mark('#fff', '#fff'), { scale: 1.3, background: null }), 'badge-96.png', 96)

  const planNames = PLANS.map((p) => (p.id === 'omad' ? 'OMAD' : p.id))
  const plansText = `${planNames.slice(1, 3).join(', ')},<br>${planNames.slice(3).join(', ')}`
  for (const lang of PUBLIC_LOCALES) {
    const [tagline, fasting, eating] = COPY[lang]
    mkdirSync(join(out, 'og', lang), { recursive: true })
    shot(og('Deju', tagline, plansText), `og/${lang}/home.png`, 1200, 630)
    PLANS.forEach((plan, i) => {
      shot(
        og(planNames[i], `${plan.fastHours} h<br>${fasting}`, `${plan.windowHours} h<br>${eating}`, true),
        `og/${lang}/${plan.id.replace(':', '-')}.png`,
        1200,
        630,
      )
    })
  }

  // A few browsers at a time: fast without exhausting memory.
  const worker = async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) await render(job)
  }
  await Promise.all(Array.from({ length: 4 }, worker))
} finally {
  rmSync(tmp, { recursive: true })
}
