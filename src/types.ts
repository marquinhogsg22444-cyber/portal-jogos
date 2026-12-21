export type Game = {
  id: string
  title: string
  category: string
  coverUrl: string
  gameUrl: string
  description?: string
}

export type NewGame = Omit<Game, 'id'>
