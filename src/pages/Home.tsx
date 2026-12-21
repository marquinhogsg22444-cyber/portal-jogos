import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import GameCard from '../components/GameCard'
import { useGames } from '../context/GamesContext'
import { useInstgame } from '../context/InstgameContext'
import { CATEGORIES } from '../data/games'
import {
  DEFAULT_OG_IMAGE,
  HOME_DESCRIPTION,
  HOME_TITLE,
  HOME_URL,
  SITE_NAME,
} from '../data/seo'
import type { Game } from '../types'
import {
  clearRecentGames,
  getRecentGameIds,
  RECENT_GAMES_EVENT,
} from '../utils/recentGames'

// Busca sem diferenciar maiúsculas/minúsculas ou acentos ("acao" acha "Ação").
function normalizeText(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export default function Home() {
  const { games: localGames } = useGames()
  const {
    games: apiGames,
    status: apiStatus,
    error: apiError,
    refresh: refreshApi,
  } = useInstgame()
  const games = [...localGames, ...apiGames]

  const [recentIds, setRecentIds] = useState<string[]>(() =>
    getRecentGameIds(),
  )
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Todas')

  // Mantém a seção "Jogados recentemente" em sincronia com o localStorage
  // (outra aba ou alterações feitas enquanto a Home está aberta).
  useEffect(() => {
    const sync = () => setRecentIds(getRecentGameIds())
    window.addEventListener(RECENT_GAMES_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(RECENT_GAMES_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const gamesById = new Map(games.map((game) => [game.id, game]))
  const recentGames = recentIds
    .map((id) => gamesById.get(id))
    .filter((game): game is Game => Boolean(game))
    .slice(0, 4)

  const normalizedQuery = normalizeText(query)
  const matchesQuery = (title: string) =>
    normalizedQuery === '' || normalizeText(title).includes(normalizedQuery)

  // Jogos que passam apenas pela busca: usado nos contadores das categorias.
  const queryMatches = games.filter((game) => matchesQuery(game.title))
  const filtered = queryMatches.filter(
    (game) => category === 'Todas' || game.category === category,
  )

  const isFiltering = normalizedQuery !== '' || category !== 'Todas'
  const categories = [
    'Todas',
    ...Array.from(
      new Set([...CATEGORIES, ...games.map((game) => game.category)]),
    ),
  ]

  const countFor = (item: string) =>
    item === 'Todas'
      ? queryMatches.length
      : queryMatches.filter((game) => game.category === item).length

  const clearFilters = () => {
    setQuery('')
    setCategory('Todas')
  }

  return (
    <div className="space-y-10">
      <Helmet>
        <title>{HOME_TITLE}</title>
        <meta name="description" content={HOME_DESCRIPTION} />
        <link rel="canonical" href={HOME_URL} />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="pt_BR" />
        <meta property="og:site_name" content={SITE_NAME} />
        <meta property="og:title" content={HOME_TITLE} />
        <meta property="og:description" content={HOME_DESCRIPTION} />
        <meta property="og:image" content={DEFAULT_OG_IMAGE} />
        <meta
          property="og:image:alt"
          content="GameHub — Jogos Online Grátis no Navegador"
        />
        <meta property="og:url" content={HOME_URL} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={HOME_TITLE} />
        <meta name="twitter:description" content={HOME_DESCRIPTION} />
        <meta name="twitter:image" content={DEFAULT_OG_IMAGE} />
      </Helmet>

      <section className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-violet-600/30 via-slate-900 to-cyan-500/20 p-8 sm:p-12">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">
          Portal de jogos HTML5
        </p>
        <h1 className="mt-3 max-w-2xl text-4xl font-black leading-tight text-white sm:text-5xl">
          Jogue direto no navegador, sem instalar nada.
        </h1>
        <p className="mt-4 max-w-xl text-slate-300">
          Escolha um jogo abaixo ou navegue pelas categorias para encontrar seu
          próximo desafio.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href="#jogos"
            className="rounded-xl bg-violet-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-400"
          >
            Ver jogos
          </a>
          <Link
            to="/categorias"
            className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
          >
            Navegar por categorias
          </Link>
        </div>
      </section>

      {/* Só aparece quando há jogos no histórico (últimos 4, mais recente primeiro) */}
      {recentGames.length > 0 ? (
        <section aria-labelledby="jogados-recentemente">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                id="jogados-recentemente"
                className="text-2xl font-bold text-white"
              >
                Jogados recentemente
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Continue de onde parou.
              </p>
            </div>
            <button
              type="button"
              onClick={clearRecentGames}
              className="text-sm font-medium text-slate-400 transition hover:text-white"
            >
              Limpar histórico
            </button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {recentGames.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        </section>
      ) : null}

      <section id="jogos" className="scroll-mt-20">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-white">Jogos em destaque</h2>
            <p className="mt-1 text-sm text-slate-400">
              {games.length}{' '}
              {games.length === 1 ? 'jogo disponível' : 'jogos disponíveis'}
              {apiGames.length > 0
                ? ` · ${localGames.length} do portal + ${apiGames.length} do catálogo InstGame`
                : ''}
              {apiStatus === 'loading' ? ' · carregando catálogo InstGame…' : ''}
            </p>
          </div>
          <div className="flex items-center gap-4">
            {apiStatus === 'ready' ? (
              <button
                type="button"
                onClick={refreshApi}
                className="text-sm font-medium text-slate-400 transition hover:text-white"
              >
                ↻ Atualizar catálogo
              </button>
            ) : null}
            <Link
              to="/categorias"
              className="text-sm font-medium text-cyan-300 transition hover:text-cyan-200"
            >
              Ver por categoria →
            </Link>
          </div>
        </div>

        {apiStatus === 'error' ? (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-sm text-amber-200">
            <span>
              Catálogo InstGame indisponível
              {apiError ? ` (${apiError})` : ''}. Exibindo apenas os jogos do
              portal.
            </span>
            <button
              type="button"
              onClick={refreshApi}
              className="rounded-lg border border-amber-300/30 px-3 py-1 text-xs font-semibold transition hover:bg-amber-300/10"
            >
              Tentar novamente
            </button>
          </div>
        ) : null}

        {games.length > 0 ? (
          <div className="mb-6 space-y-4 rounded-2xl border border-white/10 bg-slate-900/40 p-4">
            <div className="relative">
              <label htmlFor="busca-jogos" className="sr-only">
                Buscar jogos pelo título
              </label>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              >
                🔍
              </span>
              <input
                id="busca-jogos"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar jogos pelo título…"
                autoComplete="off"
                className="w-full rounded-xl border border-white/10 bg-slate-950/60 py-2.5 pl-10 pr-10 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-violet-400 focus:ring-2 focus:ring-violet-400/30"
              />
              {query !== '' ? (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Limpar busca"
                  className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-lg leading-none text-slate-400 transition hover:bg-white/10 hover:text-white"
                >
                  ×
                </button>
              ) : null}
            </div>

            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Filtrar por categoria"
            >
              {categories.map((item) => {
                const active = item === category
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    aria-pressed={active}
                    className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${
                      active
                        ? 'border-violet-400 bg-violet-500 text-white'
                        : 'border-white/15 bg-white/5 text-slate-300 hover:border-violet-400/50 hover:text-white'
                    }`}
                  >
                    {item}
                    <span
                      className={`ml-2 rounded-full px-2 py-0.5 text-xs ${
                        active
                          ? 'bg-white/20'
                          : 'bg-white/10 text-slate-400'
                      }`}
                    >
                      {countFor(item)}
                    </span>
                  </button>
                )
              })}
            </div>

            {isFiltering ? (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-sm text-slate-400">
                <span>
                  Mostrando{' '}
                  <strong className="text-white">{filtered.length}</strong> de{' '}
                  {games.length} jogos
                  {normalizedQuery !== ''
                    ? ` para “${query.trim()}”`
                    : ''}
                  {category !== 'Todas' ? ` em ${category}` : ''}.
                </span>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="font-medium text-cyan-300 transition hover:text-cyan-200"
                >
                  Limpar filtros
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        {games.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-slate-400">
            Nenhum jogo cadastrado ainda.{' '}
            <Link to="/admin" className="text-cyan-300 hover:text-cyan-200">
              Adicione o primeiro jogo
            </Link>
            .
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-slate-400">
            Nenhum jogo encontrado
            {normalizedQuery !== '' ? (
              <>
                {' '}
                para{' '}
                <span className="font-semibold text-white">
                  “{query.trim()}”
                </span>
              </>
            ) : null}
            {category !== 'Todas' ? (
              <>
                {' '}
                na categoria{' '}
                <span className="font-semibold text-white">{category}</span>
              </>
            ) : null}
            .{' '}
            <button
              type="button"
              onClick={clearFilters}
              className="font-medium text-cyan-300 transition hover:text-cyan-200"
            >
              Limpar filtros
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
