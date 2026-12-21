// Regera public/sitemap.xml com a Home + todos os jogos estáticos de
// src/data/games.ts (MOCK_GAMES + INSTGAME_GAMES).
//
// Uso:  npm run sitemap
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SOURCE = resolve(ROOT, 'src/data/games.ts')
const TARGET = resolve(ROOT, 'public/sitemap.xml')

const SITE_URL =
  'https://marquinhogsg22444-cyber.github.io/portal-jogos'

const source = readFileSync(SOURCE, 'utf8')
const ids = [...source.matchAll(/^\s+id: '([^']+)',\s*$/gm)].map((m) => m[1])

if (ids.length === 0) {
  throw new Error('Nenhum jogo encontrado em src/data/games.ts')
}

const lines = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<!--',
  '  Sitemap estático: Home + jogos locais + catálogo InstGame exportado',
  '  para src/data/games.ts (INSTGAME_GAMES).',
  '  As rotas usam HashRouter (#/jogo/...); regenere com `npm run sitemap`',
  '  sempre que o catálogo mudar.',
  '-->',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  '  <url>',
  `    <loc>${SITE_URL}/</loc>`,
  '    <changefreq>daily</changefreq>',
  '    <priority>1.0</priority>',
  '  </url>',
  ...ids.flatMap((id) => [
    '  <url>',
    `    <loc>${SITE_URL}/#/jogo/${encodeURIComponent(id)}</loc>`,
    '    <changefreq>weekly</changefreq>',
    '    <priority>0.8</priority>',
    '  </url>',
  ]),
  '</urlset>',
  '',
]

writeFileSync(TARGET, lines.join('\n'), 'utf8')
console.log(`Sitemap com ${ids.length + 1} URLs (${ids.length} jogos) -> ${TARGET}`)
