import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Game } from '../types'

export default function GameCard({ game }: { game: Game }) {
  const [coverFailed, setCoverFailed] = useState(false)
  const showCover = Boolean(game.coverUrl) && !coverFailed

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60 shadow-lg shadow-slate-950/40 transition duration-300 hover:-translate-y-1 hover:border-violet-400/50 hover:shadow-violet-500/10">
      <Link
        to={`/jogo/${game.id}`}
        className="relative block aspect-[16/10] overflow-hidden bg-slate-800"
        tabIndex={-1}
        aria-label={`Abrir ${game.title}`}
      >
        {showCover ? (
          <img
            src={game.coverUrl}
            alt={`Capa de ${game.title}`}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            loading="lazy"
            onError={() => setCoverFailed(true)}
          />
        ) : (
          <div className="grid h-full w-full place-items-center bg-gradient-to-br from-violet-600/50 to-cyan-500/30 text-5xl font-black text-white/80">
            {game.title.charAt(0).toUpperCase()}
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-slate-950/80 px-2.5 py-1 text-xs font-semibold text-cyan-300 backdrop-blur">
          {game.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="text-base font-bold text-white">{game.title}</h3>
          {game.description ? (
            <p className="mt-1 line-clamp-2 text-sm text-slate-400">
              {game.description}
            </p>
          ) : null}
        </div>
        <Link
          to={`/jogo/${game.id}`}
          className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
        >
          ▶ Jogar
        </Link>
      </div>
    </article>
  )
}
