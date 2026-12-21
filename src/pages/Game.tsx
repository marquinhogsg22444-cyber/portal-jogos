import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import GameCard from '../components/GameCard'
import { useGames } from '../context/GamesContext'
import { useInstgame } from '../context/InstgameContext'
import { INSTGAME_ID_PREFIX } from '../services/instgame'
import { recordRecentGame } from '../utils/recentGames'

export default function Game() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { games: localGames } = useGames()
  const { games: apiGames, status: apiStatus } = useInstgame()
  const games = [...localGames, ...apiGames]
  const game = games.find((item) => item.id === id)

  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [fullscreenError, setFullscreenError] = useState(false)

  // Registra o jogo como "jogado recentemente" ao abri-lo (também cobre
  // links diretos e o atalho "Abrir jogo" do Admin).
  const gameId = game?.id
  useEffect(() => {
    if (gameId) recordRecentGame(gameId)
  }, [gameId])

  // Mantém o rótulo do botão sincronizado, inclusive ao sair da tela cheia
  // com Esc ou pelo gesto do sistema.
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
    // Volta para a página anterior do portal quando ela existe; em link
    // direto (aberto em nova aba, por exemplo), volta para a Home.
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

  const related = games
    .filter((item) => item.category === game.category && item.id !== game.id)
    .slice(0, 4)

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      {/* Barra fina acima do iframe: voltar + título + categoria */}
      <header className="border-b border-white/10 bg-slate-900/80">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-3 py-2 sm:px-4">
          <button
            type="button"
            onClick={goBack}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
          >
            ← Voltar
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1
                className="truncate text-sm font-bold text-white sm:text-base"
                title={game.title}
              >
                {game.title}
              </h1>
              <span className="shrink-0 rounded-full bg-cyan-400/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-cyan-300">
                {game.category}
              </span>
            </div>
          </div>

          <a
            href={game.gameUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden shrink-0 items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white sm:inline-flex"
          >
            ↗ Nova aba
          </a>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl space-y-10 px-3 py-4 sm:px-4 sm:py-6">
        {/* Iframe com 80% da altura da tela e botão de tela cheia no canto */}
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black shadow-xl shadow-slate-950/40">
          <iframe
            ref={iframeRef}
            src={game.gameUrl}
            title={game.title}
            className="game-frame block w-full border-0 bg-black"
            allow="fullscreen; autoplay; gamepad; accelerometer; gyroscope"
            allowFullScreen
          />
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-pressed={isFullscreen}
            className="absolute right-2.5 top-2.5 z-10 inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-slate-950/80 px-3 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur transition hover:bg-slate-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 sm:right-3 sm:top-3 sm:text-sm"
          >
            {isFullscreen ? '⤢ Sair da tela cheia' : '⛶ Tela cheia'}
          </button>
        </div>

        {fullscreenError ? (
          <p
            role="alert"
            className="rounded-xl bg-red-500/10 px-4 py-2 text-sm text-red-300"
          >
            Não foi possível entrar em tela cheia neste navegador.
          </p>
        ) : null}

        <section aria-labelledby="como-jogar">
          <h2
            id="como-jogar"
            className="text-xl font-bold text-white sm:text-2xl"
          >
            Como jogar
          </h2>
          <div className="mt-3 space-y-3 rounded-2xl border border-white/10 bg-slate-900/50 p-5 text-sm leading-relaxed text-slate-300">
            <p>
              O jogo <strong className="text-white">{game.title}</strong> roda
              direto aqui no navegador, sem precisar instalar nada. Clique ou
              toque na área do jogo para começar a jogar.
            </p>
            <p>
              Para uma experiência mais imersiva, use o botão{' '}
              <strong className="text-white">Tela cheia</strong> no canto
              superior direito do jogo (pressione <kbd>Esc</kbd> para sair).
            </p>
            <p>
              Se o jogo não carregar ou travar,{' '}
              <a
                href={game.gameUrl}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-cyan-300 transition hover:text-cyan-200"
              >
                abra em uma nova aba
              </a>
              .
            </p>
          </div>
        </section>

        <section aria-labelledby="controles">
          <h2
            id="controles"
            className="text-xl font-bold text-white sm:text-2xl"
          >
            Controles
          </h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <li className="rounded-xl border border-white/10 bg-slate-900/50 p-4">
              <p className="font-semibold text-white">🖱️ Mouse / toque</p>
              <p className="mt-1 text-sm text-slate-400">
                Clique, arraste ou toque para interagir com os elementos do
                jogo.
              </p>
            </li>
            <li className="rounded-xl border border-white/10 bg-slate-900/50 p-4">
              <p className="font-semibold text-white">⌨️ Teclado</p>
              <p className="mt-1 text-sm text-slate-400">
                Setas, <kbd>WASD</kbd> e <kbd>Espaço</kbd> quando o jogo
                suportar.
              </p>
            </li>
            <li className="rounded-xl border border-white/10 bg-slate-900/50 p-4">
              <p className="font-semibold text-white">🎮 Gamepad</p>
              <p className="mt-1 text-sm text-slate-400">
                Controles USB ou Bluetooth compatíveis, quando o jogo suportar.
              </p>
            </li>
          </ul>
          <p className="mt-3 text-xs text-slate-500">
            Os controles podem variar de um jogo para outro.
          </p>
        </section>

        <section aria-labelledby="jogos-relacionados">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2
              id="jogos-relacionados"
              className="text-xl font-bold text-white sm:text-2xl"
            >
              Jogos relacionados
            </h2>
            <Link
              to="/categorias"
              className="text-sm font-medium text-cyan-300 transition hover:text-cyan-200"
            >
              Ver todas as categorias →
            </Link>
          </div>

          {related.length > 0 ? (
            <div className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {related.map((item) => (
                <GameCard key={item.id} game={item} />
              ))}
            </div>
          ) : (
            <div className="mt-3 rounded-2xl border border-dashed border-white/15 p-8 text-center text-slate-400">
              Ainda não há outros jogos na categoria{' '}
              <span className="font-semibold text-white">{game.category}</span>.
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
