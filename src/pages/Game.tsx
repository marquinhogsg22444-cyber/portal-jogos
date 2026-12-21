import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useGames } from '../context/GamesContext'
import { useInstgame } from '../context/InstgameContext'
import { INSTGAME_ID_PREFIX } from '../services/instgame'

export default function Game() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { games: localGames } = useGames()
  const { games: apiGames, status: apiStatus } = useInstgame()
  const game = [...localGames, ...apiGames].find((item) => item.id === id)

  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [fullscreenError, setFullscreenError] = useState(false)

  // Mantém o rótulo do botão sincronizado, inclusive quando o usuário sai
  // da tela cheia com Esc ou pelo gesto do sistema.
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === iframeRef.current)
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () =>
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  const toggleFullscreen = useCallback(async () => {
    const iframe = iframeRef.current
    if (!iframe) return

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      } else if (typeof iframe.requestFullscreen === 'function') {
        await iframe.requestFullscreen()
      } else {
        setFullscreenError(true)
        return
      }
      setFullscreenError(false)
    } catch {
      setFullscreenError(true)
    }
  }, [])

  const goBack = () => {
    // Se o jogo foi aberto a partir de outra página do portal, volta para ela;
    // em link direto (sem histórico interno), volta para a Home.
    const idx = (window.history.state as { idx?: number } | null)?.idx
    if (typeof idx === 'number' && idx > 0) {
      navigate(-1)
    } else {
      navigate('/')
    }
  }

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

  return (
    <div className="flex h-screen flex-col bg-slate-950 text-slate-200">
      <header className="flex items-center gap-3 border-b border-white/10 bg-slate-900/80 px-4 py-3">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
        >
          ← Voltar
        </button>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-pressed={isFullscreen}
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-500 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-violet-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
          >
            {isFullscreen ? '⤢ Sair da tela cheia' : '⛶ Tela cheia'}
          </button>
          <a
            href={game.gameUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1.5 rounded-lg border border-white/15 px-3.5 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white sm:inline-flex"
          >
            ↗ Nova aba
          </a>
        </div>
      </header>

      <section className="flex items-center gap-4 border-b border-white/10 bg-slate-900/40 px-4 py-2.5">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-cyan-300">
            {game.category}
          </p>
          <h1
            className="mt-0.5 truncate text-lg font-bold text-white sm:text-xl"
            title={game.title}
          >
            {game.title}
          </h1>
        </div>
        {game.description ? (
          <p className="hidden max-w-md text-right text-sm text-slate-400 md:line-clamp-2">
            {game.description}
          </p>
        ) : null}
      </section>

      {fullscreenError ? (
        <p
          role="alert"
          className="bg-red-500/10 px-4 py-2 text-sm text-red-300"
        >
          Não foi possível entrar em tela cheia neste navegador.
        </p>
      ) : null}

      <main className="min-h-0 flex-1 bg-black">
        <iframe
          ref={iframeRef}
          src={game.gameUrl}
          title={game.title}
          className="h-full w-full border-0 bg-black"
          allow="fullscreen; autoplay; gamepad"
          allowFullScreen
        />
      </main>
    </div>
  )
}
