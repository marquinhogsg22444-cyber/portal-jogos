const STORAGE_KEY = 'portal-jogos:recentes:v1'
const MAX_RECENT = 12

/** Evento disparado quando a lista de recentes muda (para atualizar a Home). */
export const RECENT_GAMES_EVENT = 'portal-jogos:recentes'

export function getRecentGameIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item): item is string => typeof item === 'string')
  } catch {
    return []
  }
}

/** Salva o id no topo da lista de jogados recentemente (sem duplicar). */
export function recordRecentGame(id: string) {
  if (!id) return
  const next = [
    id,
    ...getRecentGameIds().filter((existing) => existing !== id),
  ].slice(0, MAX_RECENT)

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Armazenamento indisponível: a seção apenas não persiste.
  }

  window.dispatchEvent(new CustomEvent(RECENT_GAMES_EVENT))
}

export function clearRecentGames() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nada a fazer.
  }
  window.dispatchEvent(new CustomEvent(RECENT_GAMES_EVENT))
}
