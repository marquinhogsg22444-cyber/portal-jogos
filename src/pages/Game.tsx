import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { Helmet } from 'react-helmet-async'
import { Link, useNavigate, useParams } from 'react-router-dom'
import GameCard from '../components/GameCard'
import { useGames } from '../context/GamesContext'
import { useInstgame } from '../context/InstgameContext'
import { getGameSeo, SITE_NAME } from '../data/seo'
import { INSTGAME_ID_PREFIX } from '../services/instgame'
import { recordRecentGame } from '../utils/recentGames'

type InfoTab = 'como-jogar' | 'controles' | 'relacionados'

const TABS: Array<{ id: InfoTab; label: string; icon: string }> = [
  { id: 'como-jogar', label: 'Como jogar', icon: '📖' },
  { id: 'controles', label: 'Controles', icon: '🎮' },
  { id: 'relacionados', label: 'Jogos relacionados', icon: '🧩' },
]

// Descrições breves (mockadas) usadas em "Como jogar" quando o jogo não tem
// uma descrição própria.
const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  Ação: 'Enfrente inimigos e desafios rápidos que exigem reflexos e pontaria.',
  Puzzle: 'Resolva quebra-cabeças e exercite o raciocínio a cada fase.',
  Corrida: 'Acelere por pistas cheias de obstáculos e dispute o melhor tempo.',
  Arcade: 'Reviva a diversão dos fliperamas clássicos em partidas rápidas.',
  Esportes: 'Mostre suas habilidades em desafios esportivos cheios de ação.',
  Aventura: 'Explore cenários, encontre pistas e avance pela história.',
  Estratégia: 'Planeje cada movimento com calma para vencer os desafios.',
}

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex min-w-6 items-center justify-center rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-100">
      {children}
    </kbd>
  )
}

export default function Game() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { games: localGames } = useGames()
  const { games: apiGames, status: apiStatus } = useInstgame()
  const games = [...localGames, ...apiGames]
  const game = games.find((item) => item.id === id)

  const iframeRef = useRef<HTMLIFrameElement>(null)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [fullscreenError, setFullscreenError] = useState(false)
  const [activeTab, setActiveTab] = useState<InfoTab>('como-jogar')

  // Registra o jogo como "jogado recentemente", volta para a aba inicial e
  // rola para o topo ao abrir/trocar de jogo (ex.: clique em relacionado).
  const gameId = game?.id
  useEffect(() => {
    if (!gameId) return
    recordRecentGame(gameId)
    setActiveTab('como-jogar')
    window.scrollTo({ top: 0 })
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
        <>
          <Helmet>
            <title>{`Carregando jogo… | ${SITE_NAME}`}</title>
            <meta name="robots" content="noindex" />
          </Helmet>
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
        </>
      )
    }

    return (
      <>
        <Helmet>
          <title>{`Jogo não encontrado | ${SITE_NAME}`}</title>
          <meta name="robots" content="noindex" />
        </Helmet>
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
      </>
    )
  }

  const seo = getGameSeo(game)

  // 4 jogos: prioriza os da mesma categoria e completa com outros jogos
  // quando a categoria ainda não tem 4 opções (ex.: catálogo local pequeno).
  const sameCategory = games.filter(
    (item) => item.id !== game.id && item.category === game.category,
  )
  const others = games.filter(
    (item) => item.id !== game.id && item.category !== game.category,
  )
  const related = [...sameCategory, ...others].slice(0, 4)

  const descriptionIsTags = game.description?.includes(' · ') ?? false
  const categoryHint =
    CATEGORY_DESCRIPTIONS[game.category] ??
    `Um jogo de ${game.category} cheio de desafios para jogar direto no navegador.`

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const last = TABS.length - 1
    let nextIndex: number | null = null

    if (event.key === 'ArrowRight') nextIndex = index === last ? 0 : index + 1
    else if (event.key === 'ArrowLeft') nextIndex = index === 0 ? last : index - 1
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = last

    if (nextIndex === null) return
    event.preventDefault()
    setActiveTab(TABS[nextIndex].id)
    tabRefs.current[nextIndex]?.focus()
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <Helmet>
        <title>{seo.title}</title>
        <meta name="description" content={seo.description} />
        <link rel="canonical" href={seo.url} />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="pt_BR" />
        <meta property="og:site_name" content={SITE_NAME} />
        <meta property="og:title" content={seo.title} />
        <meta property="og:description" content={seo.description} />
        <meta property="og:image" content={seo.image} />
        <meta property="og:image:alt" content={`Capa do jogo ${game.title}`} />
        <meta property="og:url" content={seo.url} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seo.title} />
        <meta name="twitter:description" content={seo.description} />
        <meta name="twitter:image" content={seo.image} />
      </Helmet>

      {/* Barra fina acima do iframe: voltar + título + categoria */}
      <header className="border-b border-white/10 bg-slate-900/80">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-3 py-2 sm:px-4">
          <button
            type="button"
            onClick={goBack}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-sm font-medium text-slate-100 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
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

      <main className="mx-auto w-full max-w-6xl space-y-8 px-3 py-4 sm:px-4 sm:py-6">
        {/*
          Iframe com 80% da altura da tela (h-[80vh]; h-[80dvh] quando o
          navegador suporta, para acompanhar a barra do celular). O min-h
          garante que o jogo não fique comprimido em telas baixas.
        */}
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black shadow-xl shadow-slate-950/40">
          <iframe
            ref={iframeRef}
            src={game.gameUrl}
            title={game.title}
            className="block h-[80vh] min-h-[320px] w-full border-0 bg-black supports-[height:80dvh]:h-[80dvh]"
            allow="fullscreen; autoplay; gamepad; accelerometer; gyroscope"
            allowFullScreen
          />
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-pressed={isFullscreen}
            className="absolute right-2.5 top-2.5 z-10 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-slate-950/80 px-3 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur transition hover:bg-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 sm:right-3 sm:top-3 sm:text-sm"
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

        {/* Abas: Como jogar · Controles · Jogos relacionados */}
        <section aria-label="Informações do jogo">
          <div
            role="tablist"
            aria-label="Informações do jogo"
            className="flex gap-1 overflow-x-auto rounded-2xl border border-white/10 bg-slate-900/40 p-1.5 sm:gap-2 sm:p-2"
          >
            {TABS.map((tab, index) => {
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  ref={(element) => {
                    tabRefs.current[index] = element
                  }}
                  id={`tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 sm:px-4 ${
                    active
                      ? 'bg-violet-500 text-white shadow-lg shadow-violet-950/30'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span aria-hidden="true">{tab.icon}</span>
                  {tab.label}
                </button>
              )
            })}
          </div>

          <div
            id={`panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeTab}`}
            tabIndex={0}
            className="mt-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-300/60"
          >
            {activeTab === 'como-jogar' ? (
              <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-900/50 p-5 text-sm leading-relaxed text-slate-300">
                {game.description ? (
                  <p
                    className={
                      descriptionIsTags
                        ? 'text-xs font-semibold uppercase tracking-wide text-cyan-300'
                        : 'text-base text-slate-200'
                    }
                  >
                    {descriptionIsTags
                      ? `Tags: ${game.description}`
                      : game.description}
                  </p>
                ) : null}
                <p>{categoryHint}</p>
                <ol className="list-decimal space-y-1.5 pl-5 marker:font-semibold marker:text-violet-300">
                  <li>Clique ou toque na área do jogo para começar.</li>
                  <li>
                    Use o botão{' '}
                    <strong className="text-white">Tela cheia</strong> no canto
                    superior direito do jogo para jogar em tela inteira;
                    pressione <Kbd>Esc</Kbd> para sair.
                  </li>
                  <li>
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
                  </li>
                </ol>
              </div>
            ) : null}

            {activeTab === 'controles' ? (
              <div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-slate-900/50 p-5">
                    <h3 className="flex items-center gap-2 text-base font-bold text-white">
                      <span aria-hidden="true">🖥️</span> No computador
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      Teclado e mouse
                    </p>
                    <ul className="mt-3 space-y-2 text-sm text-slate-300">
                      <li className="flex flex-wrap items-center gap-1.5">
                        <Kbd>←</Kbd>
                        <Kbd>→</Kbd>
                        <span>ou</span>
                        <Kbd>A</Kbd>
                        <Kbd>D</Kbd>
                        <span>— mover</span>
                      </li>
                      <li className="flex flex-wrap items-center gap-1.5">
                        <Kbd>Espaço</Kbd>
                        <span>— ação principal (pular, atirar ou confirmar)</span>
                      </li>
                      <li className="flex flex-wrap items-center gap-1.5">
                        <Kbd>Mouse</Kbd>
                        <span>— clicar, mirar e arrastar</span>
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-slate-900/50 p-5">
                    <h3 className="flex items-center gap-2 text-base font-bold text-white">
                      <span aria-hidden="true">📱</span> No celular
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      Toque na tela
                    </p>
                    <ul className="mt-3 space-y-2 text-sm text-slate-300">
                      <li className="flex flex-wrap items-center gap-1.5">
                        <Kbd>Toque</Kbd>
                        <span>— tocar para selecionar ou confirmar</span>
                      </li>
                      <li className="flex flex-wrap items-center gap-1.5">
                        <Kbd>Toque e arraste</Kbd>
                        <span>— mover, mirar ou deslizar</span>
                      </li>
                      <li>
                        Em alguns jogos, botões virtuais aparecem na própria
                        tela do jogo.
                      </li>
                    </ul>
                  </div>
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  Os controles podem variar de um jogo para outro — as dicas
                  acima são gerais.
                </p>
              </div>
            ) : null}

            {activeTab === 'relacionados' ? (
              <div>
                {related.length > 0 ? (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {related.map((item) => (
                      <GameCard key={item.id} game={item} />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-white/15 p-8 text-center text-slate-400">
                    Ainda não há outros jogos para recomendar.
                  </div>
                )}
                <div className="mt-4">
                  <Link
                    to="/categorias"
                    className="text-sm font-medium text-cyan-300 transition hover:text-cyan-200"
                  >
                    Ver todas as categorias →
                  </Link>
                </div>
              </div>
            ) : null}
          </div>
        </section>
      </main>
    </div>
  )
}
