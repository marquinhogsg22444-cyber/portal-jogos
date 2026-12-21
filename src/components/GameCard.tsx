import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Game } from '../types'
import { recordRecentGame } from '../utils/recentGames'

export default function GameCard({ game }: { game: Game }) {
  const [coverFailed, setCoverFailed] = useState(false)
  const showCover = Boolean(game.coverUrl) && !coverFailed

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-lg shadow-slate-950/40 transition duration-300 hover:-translate-y-1 hover:border-violet-400/50 hover:shadow-xl hover:shadow-violet-500/20">
      <Link
        to={`/jogo/${game.id}`}
        onClick={() => recordRecentGame(game.id)}
        aria-label={`Jogar ${game.title}`}
        className="relative block aspect-video w-full overflow-hidden bg-slate-800 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-violet-300"
      >
        {/* Capa em miniatura 16:9 preenchendo todo o card */}
        {showCover ? (
          <img
            src={game.coverUrl}
            alt={`Capa de ${game.title}`}
            className="absolute inset-0 h-full w-full object-cover transition duration-500 ease-out group-hover:scale-105"
            loading="lazy"
            onError={() => setCoverFailed(true)}
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 grid place-items-center bg-gradient-to-br from-violet-600/60 to-cyan-500/30 text-6xl font-black text-white/80"
          >
            {game.title.charAt(0).toUpperCase()}
          </div>
        )}

        {/* Gradiente escuro na base para o título ficar legível sobre a capa */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/35 to-slate-950/5 transition duration-300 group-hover:from-slate-950 group-hover:via-slate-950/60"
        />

        {/* Categoria no canto superior esquerdo */}
        <span className="absolute left-3 top-3 z-10 rounded-full bg-slate-950/80 px-2.5 py-1 text-xs font-semibold text-cyan-300 backdrop-blur">
          {game.category}
        </span>

        {/* Título na parte inferior, com o botão Jogar ao lado */}
        <div className="absolute inset-x-0 bottom-0 z-10 flex items-end gap-3 p-4">
          <h3
            className="min-w-0 flex-1 line-clamp-2 text-base font-bold leading-snug text-white drop-shadow-md sm:text-lg"
            title={game.title}
          >
            {game.title}
          </h3>
          <span
            aria-hidden="true"
            className="inline-flex shrink-0 translate-y-0 items-center gap-1.5 rounded-xl bg-violet-500 px-4 py-2 text-sm font-semibold text-white opacity-100 shadow-lg shadow-violet-950/40 transition duration-300 group-hover:bg-violet-400 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-within:translate-y-0 sm:group-focus-within:opacity-100"
          >
            ▶ Jogar
          </span>
        </div>
      </Link>
    </article>
  )
}
