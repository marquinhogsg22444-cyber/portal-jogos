import { useSearchParams } from 'react-router-dom'
import GameCard from '../components/GameCard'
import { useGames } from '../context/GamesContext'
import { useInstgame } from '../context/InstgameContext'
import { CATEGORIES } from '../data/games'

export default function Categories() {
  const { games: localGames } = useGames()
  const { games: apiGames } = useInstgame()
  const games = [...localGames, ...apiGames]
  const [searchParams, setSearchParams] = useSearchParams()
  const selected = searchParams.get('categoria') ?? 'Todas'

  // Mostra sempre as categorias principais, além de qualquer categoria
  // personalizada (do Admin ou do catálogo InstGame).
  const categories = [
    'Todas',
    ...Array.from(
      new Set([...CATEGORIES, ...games.map((game) => game.category)]),
    ),
  ]

  const filtered =
    selected === 'Todas'
      ? games
      : games.filter((game) => game.category === selected)

  const countFor = (category: string) =>
    category === 'Todas'
      ? games.length
      : games.filter((game) => game.category === category).length

  const selectCategory = (category: string) => {
    if (category === 'Todas') {
      setSearchParams({}, { replace: true })
    } else {
      setSearchParams({ categoria: category }, { replace: true })
    }
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-black text-white">Categorias</h1>
        <p className="mt-2 text-slate-400">
          Filtre os jogos por gênero e encontre o que combina com você.
        </p>
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoria">
        {categories.map((category) => {
          const active = category === selected
          return (
            <button
              key={category}
              type="button"
              onClick={() => selectCategory(category)}
              aria-pressed={active}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                active
                  ? 'border-violet-400 bg-violet-500 text-white'
                  : 'border-white/15 bg-white/5 text-slate-300 hover:border-violet-400/50 hover:text-white'
              }`}
            >
              {category}
              <span
                className={`ml-2 rounded-full px-2 py-0.5 text-xs ${
                  active ? 'bg-white/20' : 'bg-white/10 text-slate-400'
                }`}
              >
                {countFor(category)}
              </span>
            </button>
          )
        })}
      </div>

      {filtered.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-slate-400">
          Nenhum jogo encontrado na categoria{' '}
          <span className="font-semibold text-white">{selected}</span>.
        </div>
      )}
    </div>
  )
}
