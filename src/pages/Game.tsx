import { useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useGames } from '../context/GamesContext'
import { useInstgame } from '../context/InstgameContext'
import { INSTGAME_ID_PREFIX } from '../services/instgame'

export default function Game() {
  const { id } = useParams()
  const { games: localGames } = useGames()
  const { games: apiGames, status: apiStatus } = useInstgame()
  const game = [...localGames, ...apiGames].find((item) => item.id === id)
  const frameRef = useRef<HTMLDivElement>(null)
  const [fullscreenError, setFullscreenError] = useState(false)

  if (!game) {
    const stillLoading =
      apiStatus === 'loading' && Boolean(id?.startsWith(INSTGAME_ID_PREFIX))

    if (stillLoading) {
      return (
        <div className="grid min-h-screen place-items-center bg-slate-950 px-4 text-center text-slate-200">
          <div>
            <p className="text-5xl">🎮</p>
            <h1 className="mt-4 text-2xl font-bold text-white">
              Carregando jogo…
            </h1>
            <p className="mt-2 text-slate-400">
              Buscando o jogo no catálogo InstGame.
            </p>
          </div>
        </div>
      )
    }

    return (
      <div className="grid min-h-screen place-items-center bg-slate-950 px-4 text-center text-slate-200">
        <div>
          <p className="text-5xl">🕹️</p>
          <h1 className="mt-4 text-2xl font-bold text-white">
            Jogo não encontrado
          </h1>
          <p className="mt-2 text-slate-400">
            O jogo que você tentou abrir não existe ou foi removido.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex rounded-xl bg-violet-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-400"
          >
            Voltar para a página inicial
          </Link>
        </div>
      </div>
    )
  }

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      } else {
        await frameRef.current?.requestFullscreen()
      }
      setFullscreenError(false)
    } catch {
      setFullscreenError(true)
    }
  }

  return (
    <div className="flex h-screen flex-col bg-slate-950 text-slate-200">
      <header className="flex flex-wrap items-center gap-3 border-b border-white/10 bg-slate-900/80 px-4 py-3">
        <Link
          to="/"
          className="rounded-lg border border-white/10 px-3 py-1.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
        >
          ← Voltar
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-bold text-white">
            {game.title}
          </h1>
          <p className="text-xs font-medium text-cyan-300">{game.category}</p>
        </div>
        <button
          type="button"
          onClick={toggleFullscreen}
          className="rounded-lg border border-white/10 px-3 py-1.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
        >
          ⛶ Tela cheia
        </button>
        <a
          href={game.gameUrl}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg border border-white/10 px-3 py-1.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
        >
          ↗ Nova aba
        </a>
      </header>

      {fullscreenError ? (
        <p className="bg-red-500/10 px-4 py-2 text-sm text-red-300">
          Não foi possível entrar em tela cheia neste navegador.
        </p>
      ) : null}

      <div ref={frameRef} className="flex-1 bg-black">
        <iframe
          src={game.gameUrl}
          title={game.title}
          className="h-full w-full border-0"
          allow="fullscreen; autoplay; gamepad"
          allowFullScreen
        />
      </div>
    </div>
  )
}
