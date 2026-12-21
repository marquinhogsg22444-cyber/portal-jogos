import type { Game } from '../types'

/** Prefixo usado nos ids dos jogos vindos da API para não colidir com os locais. */
export const INSTGAME_ID_PREFIX = 'inst-'

/** Formato de um jogo retornado por GET /api/games do @instgame/cli. */
export type InstgameGame = {
  id: string
  slug: string
  name: string
  icon?: string
  banner?: string
  flash?: string
  indexUrl?: string
  playUrl: string
  orientation?: string
  remark?: string
  category?: string
  categoryName?: string
  tags?: string[]
  tagNames?: string[]
  createdAt?: string
  updatedAt?: string
}

// Em dev o Vite faz proxy de /api para http://127.0.0.1:3000 (instgame serve).
// Em produção (GitHub Pages) a API não existe; a falha é tratada e o portal
// continua exibindo apenas os jogos locais. Dá para apontar para outra URL
// com a variável de ambiente VITE_INSTGAME_API_URL.
const API_BASE: string =
  import.meta.env.VITE_INSTGAME_API_URL ??
  `${import.meta.env.BASE_URL}api`.replace(/\/{2,}/g, '/')

const CATEGORY_TRANSLATIONS: Record<string, string> = {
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
  Casual: 'Casual',
  Music: 'Música',
  'Role Playing': 'RPG',
}

export function mapInstgameCategory(name?: string): string {
  if (!name) return 'Outros'
  return CATEGORY_TRANSLATIONS[name] ?? name
}

export function mapInstgameGame(item: InstgameGame): Game | null {
  if (!item || !item.slug || !item.name || !item.playUrl) return null
  const tags = item.tagNames?.filter(Boolean) ?? []
  return {
    id: `${INSTGAME_ID_PREFIX}${item.slug}`,
    title: item.name,
    category: mapInstgameCategory(item.categoryName),
    coverUrl: item.banner || item.icon || '',
    gameUrl: item.playUrl,
    description: tags.length > 0 ? tags.join(' · ') : item.remark || undefined,
  }
}

type FetchOptions = {
  category?: string
  search?: string
  count?: number
  signal?: AbortSignal
}

export async function fetchInstgameGames({
  category,
  search,
  count = 10,
  signal,
}: FetchOptions = {}): Promise<InstgameGame[]> {
  const params = new URLSearchParams({ count: String(count) })
  if (category) params.set('category', category)
  if (search) params.set('search', search)

  const response = await fetch(`${API_BASE}/games?${params.toString()}`, {
    signal,
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) {
    throw new Error(`API InstGame respondeu ${response.status}`)
  }
  const data: unknown = await response.json()
  if (!Array.isArray(data)) {
    throw new Error('Resposta inesperada da API InstGame')
  }
  return data as InstgameGame[]
}

// Categorias da API que interessam ao portal (as demais ficam de fora).
const CATEGORY_REQUESTS: Array<{ category: string; count: number }> = [
  { category: 'Action', count: 5 },
  { category: 'Shooting', count: 5 },
  { category: 'Arcade', count: 5 },
  { category: 'Puzzle', count: 6 },
  { category: 'Racing', count: 5 },
  { category: 'Sports', count: 5 },
  { category: 'Adventure', count: 6 },
  { category: 'Strategy', count: 4 },
]

/**
 * Busca jogos de várias categorias em paralelo e devolve a lista já no
 * formato do portal. Se alguma categoria falhar, as outras continuam.
 */
export async function fetchInstgameCatalog(signal?: AbortSignal): Promise<Game[]> {
  const results = await Promise.allSettled(
    CATEGORY_REQUESTS.map(({ category, count }) =>
      fetchInstgameGames({ category, count, signal }),
    ),
  )

  const seen = new Set<string>()
  const games: Game[] = []
  let failures = 0

  for (const result of results) {
    if (result.status === 'rejected') {
      failures += 1
      continue
    }
    for (const item of result.value) {
      const game = mapInstgameGame(item)
      if (!game || seen.has(game.id)) continue
      seen.add(game.id)
      games.push(game)
    }
  }

  if (games.length === 0) {
    const reason =
      results.find((result) => result.status === 'rejected') as
        | PromiseRejectedResult
        | undefined
    throw reason?.reason instanceof Error
      ? reason.reason
      : new Error('Não foi possível carregar os jogos da API InstGame')
  }

  if (failures > 0) {
    console.warn(`[instgame] ${failures} categoria(s) falharam ao carregar.`)
  }

  return games
}
