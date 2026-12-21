import { Link } from 'react-router-dom'
import GameCard from '../components/GameCard'
import { useGames } from '../context/GamesContext'

export default function HomePage() {
  const { games } = useGames()

  return (
    <div className="space-y-10">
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

      <section id="jogos" className="scroll-mt-20">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-white">Jogos em destaque</h2>
            <p className="mt-1 text-sm text-slate-400">
              {games.length} {games.length === 1 ? 'jogo disponível' : 'jogos disponíveis'}
            </p>
          </div>
          <Link
            to="/categorias"
            className="text-sm font-medium text-cyan-300 transition hover:text-cyan-200"
          >
            Ver por categoria →
          </Link>
        </div>

        {games.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {games.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-slate-400">
            Nenhum jogo cadastrado ainda.{' '}
            <Link to="/admin" className="text-cyan-300 hover:text-cyan-200">
              Adicione o primeiro jogo
            </Link>
            .
          </div>
        )}
      </section>
    </div>
  )
}
