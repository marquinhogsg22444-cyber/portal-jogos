// Exporta o catálogo InstGame do mock server local para src/data/games.ts.
//
// Uso:
//   1. Em outro terminal, suba o mock server:  instgame serve
//   2. Rode:  npm run export:instgame
//
// O script consulta /api/categories e /api/games de cada categoria mapeada,
// converte para o formato do portal e substitui o bloco INSTGAME_GAMES em
// src/data/games.ts. Nenhuma chamada à API é feita em tempo de execução.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const API = process.env.INSTGAME_API_URL ?? 'http://127.0.0.1:3000/api'
const TARGET = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../src/data/games.ts',
)

// Mesmas traduções usadas pelo portal (categoria da API -> categoria do site).
const CATEGORY_TRANSLATIONS = {
  Action: 'Ação',
  Shooting: 'Ação',
  Battle: 'Ação',
  Puzzle: 'Puzzle',
  Board: 'Puzzle',
  Card: 'Puzzle',
  Synthesis: 'Puzzle',
  Racing: 'Corrida',
  Sports: 'Esportes',
  Adventure: 'Aventura',
  Arcade: 'Arcade',
  '.io': 'Arcade',
  Parkour: 'Arcade',
  Strategy: 'Estratégia',
  Simulation: 'Estratégia',
}

const ORDER = [
  'Ação',
  'Puzzle',
  'Corrida',
  'Arcade',
  'Esportes',
  'Aventura',
  'Estratégia',
]

async function getJson(url) {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`${url} respondeu ${response.status}`)
  }
  return response.json()
}

const categories = await getJson(`${API}/categories`)
const countByName = new Map(categories.map((item) => [item.name, item.count]))

const seen = new Set()
const games = []

for (const [apiCategory, mappedCategory] of Object.entries(CATEGORY_TRANSLATIONS)) {
  const total = countByName.get(apiCategory) ?? 0
  if (total === 0) continue

  const params = new URLSearchParams({
    category: apiCategory,
    count: String(total + 5),
  })
  const items = await getJson(`${API}/games?${params.toString()}`)

  for (const item of items) {
    if (!item || !item.slug || !item.name || !item.playUrl) continue
    const id = `inst-${item.slug}`
    if (seen.has(id)) continue
    seen.add(id)

    const tags = item.tagNames?.filter(Boolean) ?? []
    games.push({
      id,
      title: item.name,
      category: mappedCategory,
      coverUrl: item.banner || item.icon || '',
      gameUrl: item.playUrl,
      description: tags.length > 0 ? tags.join(' · ') : item.remark || undefined,
    })
  }
}

games.sort((a, b) => {
  const orderDiff = ORDER.indexOf(a.category) - ORDER.indexOf(b.category)
  if (orderDiff !== 0) return orderDiff
  const titleDiff = a.title.localeCompare(b.title, 'pt-BR', {
    sensitivity: 'base',
  })
  return titleDiff !== 0 ? titleDiff : a.id.localeCompare(b.id)
})

const header = [
  '',
  '// Catálogo InstGame exportado do mock server local (http://127.0.0.1:3000/api/games)',
  '// e salvo estaticamente para o portal funcionar sem depender do servidor.',
  '// Para atualizar, suba o `instgame serve` e rode `npm run export:instgame`.',
  'export const INSTGAME_GAMES: Game[] = [',
]

const body = games.flatMap((game) => [
  '  {',
  `    id: '${game.id}',`,
  `    title: ${JSON.stringify(game.title)},`,
  `    category: '${game.category}',`,
  `    coverUrl: '${game.coverUrl}',`,
  `    gameUrl: '${game.gameUrl}',`,
  ...(game.description
    ? [`    description: ${JSON.stringify(game.description)},`]
    : []),
  '  },',
])

const block = [...header, ...body, ']', ''].join('\n')

const current = readFileSync(TARGET, 'utf8')
const marker = '\nexport const INSTGAME_GAMES'
// Descarta o bloco anterior e o comentário que vem logo acima dele, para que
// rodar o script várias vezes não acumule cabeçalhos duplicados.
const base = (
  current.includes(marker) ? current.slice(0, current.indexOf(marker)) : current
)
  .replace(/(?:\s*\/\/[^\n]*)+[\r\n]*$/, '')
  .trimEnd()
writeFileSync(TARGET, `${base}\n${block}`, 'utf8')

const byCategory = {}
for (const game of games) {
  byCategory[game.category] = (byCategory[game.category] ?? 0) + 1
}
console.log(`Exportados ${games.length} jogos para ${TARGET}`)
console.table(byCategory)
