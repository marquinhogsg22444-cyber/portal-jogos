import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { fetchInstgameCatalog, INSTGAME_ID_PREFIX } from '../services/instgame'
import type { Game } from '../types'

type InstgameStatus = 'loading' | 'ready' | 'error' | 'disabled'

type InstgameContextValue = {
  games: Game[]
  status: InstgameStatus
  error: string | null
  refresh: () => void
}

// Em dev o Vite faz proxy de /api para o mock (instgame serve). Em produção o
// catálogo só é consultado se VITE_INSTGAME_API_URL apontar para uma API real;
// caso contrário o portal usa apenas os jogos locais, sem erros no console.
const API_ENABLED =
  import.meta.env.DEV || Boolean(import.meta.env.VITE_INSTGAME_API_URL)

const CACHE_KEY = 'portal-jogos:instgame:v1'

function isGame(item: unknown): item is Game {
  return (
    typeof item === 'object' &&
    item !== null &&
    typeof (item as Game).id === 'string' &&
    (item as Game).id.startsWith(INSTGAME_ID_PREFIX) &&
    typeof (item as Game).title === 'string' &&
    typeof (item as Game).category === 'string' &&
    typeof (item as Game).gameUrl === 'string' &&
    typeof (item as Game).coverUrl === 'string'
  )
}

function loadCache(): Game[] {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isGame) : []
  } catch {
    return []
  }
}

function saveCache(games: Game[]) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(games))
  } catch {
    // Armazenamento indisponível: mantém apenas em memória.
  }
}

// Mantém os jogos já conhecidos (para links como #/jogo/inst-slug continuarem
// funcionando após recarregar) e coloca os recém-buscados na frente.
function mergeGames(previous: Game[], incoming: Game[]): Game[] {
  const incomingIds = new Set(incoming.map((game) => game.id))
  return [...incoming, ...previous.filter((game) => !incomingIds.has(game.id))]
}

const InstgameContext = createContext<InstgameContextValue | null>(null)

export function InstgameProvider({ children }: { children: ReactNode }) {
  const [games, setGames] = useState<Game[]>(loadCache)
  const [status, setStatus] = useState<InstgameStatus>(() => {
    if (games.length > 0) return 'ready'
    return API_ENABLED ? 'loading' : 'disabled'
  })
  const [error, setError] = useState<string | null>(null)
  const [requestId, setRequestId] = useState(0)

  useEffect(() => {
    if (!API_ENABLED) return

    const controller = new AbortController()
    let active = true

    setStatus('loading')
    setError(null)

    fetchInstgameCatalog(controller.signal)
      .then((fresh) => {
        if (!active) return
        setGames((previous) => {
          const merged = mergeGames(previous, fresh)
          saveCache(merged)
          return merged
        })
        setStatus('ready')
      })
      .catch((reason: unknown) => {
        if (!active) return
        setStatus('error')
        setError(
          reason instanceof Error
            ? reason.message
            : 'Não foi possível conectar à API InstGame',
        )
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [requestId])

  const refresh = useCallback(() => setRequestId((value) => value + 1), [])

  const value = useMemo<InstgameContextValue>(
    () => ({ games, status, error, refresh }),
    [games, status, error, refresh],
  )

  return (
    <InstgameContext.Provider value={value}>{children}</InstgameContext.Provider>
  )
}

export function useInstgame() {
  const context = useContext(InstgameContext)
  if (!context) {
    throw new Error('useInstgame precisa ser usado dentro de <InstgameProvider>')
  }
  return context
}
