import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { MOCK_GAMES } from '../data/games'
import type { Game, NewGame } from '../types'

type GamesContextValue = {
  games: Game[]
  addGame: (game: NewGame) => Game
  removeGame: (id: string) => void
  resetGames: () => void
}

const STORAGE_KEY = 'portal-jogos:games:v4'

function slugify(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function loadGames(): Game[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return MOCK_GAMES
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return MOCK_GAMES
    return parsed.filter(
      (item): item is Game =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as Game).id === 'string' &&
        typeof (item as Game).title === 'string' &&
        typeof (item as Game).category === 'string' &&
        typeof (item as Game).gameUrl === 'string' &&
        typeof (item as Game).coverUrl === 'string',
    )
  } catch {
    return MOCK_GAMES
  }
}

const GamesContext = createContext<GamesContextValue | null>(null)

export function GamesProvider({ children }: { children: ReactNode }) {
  const [games, setGames] = useState<Game[]>(loadGames)

  // Persiste qualquer alteração (adicionar, remover, restaurar).
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(games))
    } catch {
      // Sem espaço ou armazenamento indisponível: mantém em memória.
    }
  }, [games])

  // Mantém abas abertas sincronizadas quando outra aba altera a lista.
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setGames(loadGames())
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const value = useMemo<GamesContextValue>(() => {
    const addGame = (input: NewGame): Game => {
      const base = slugify(input.title) || 'jogo'
      let id = base
      let counter = 2
      while (games.some((game) => game.id === id)) {
        id = `${base}-${counter}`
        counter += 1
      }
      const game: Game = { ...input, id }
      setGames((previous) => [game, ...previous])
      return game
    }

    const removeGame = (id: string) => {
      setGames((previous) => previous.filter((game) => game.id !== id))
    }

    const resetGames = () => setGames(MOCK_GAMES)

    return { games, addGame, removeGame, resetGames }
  }, [games])

  return <GamesContext.Provider value={value}>{children}</GamesContext.Provider>
}

export function useGames() {
  const context = useContext(GamesContext)
  if (!context) {
    throw new Error('useGames precisa ser usado dentro de <GamesProvider>')
  }
  return context
}
