import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useGames } from '../context/GamesContext'
import { CATEGORIES } from '../data/games'
import type { Game } from '../types'

type FormState = {
  title: string
  category: string
  gameUrl: string
  coverUrl: string
  description: string
}

const EMPTY_FORM: FormState = {
  title: '',
  category: CATEGORIES[0],
  gameUrl: '',
  coverUrl: '',
  description: '',
}

type Feedback =
  | { type: 'success'; message: string; gameId?: string }
  | { type: 'error'; message: string }

export default function AdminPage() {
  const { games, addGame, removeGame, resetGames } = useGames()
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [feedback, setFeedback] = useState<Feedback | null>(null)

  const updateField =
    (field: keyof FormState) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      setForm((previous) => ({ ...previous, [field]: event.target.value }))
    }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!form.title.trim() || !form.gameUrl.trim()) {
      setFeedback({
        type: 'error',
        message: 'Preencha pelo menos o título e a URL do jogo.',
      })
      return
    }

    const game: Game = addGame({
      title: form.title.trim(),
      category: form.category,
      gameUrl: form.gameUrl.trim(),
      coverUrl: form.coverUrl.trim(),
      description: form.description.trim() || undefined,
    })

    setForm(EMPTY_FORM)
    setFeedback({
      type: 'success',
      message: `"${game.title}" foi adicionado com sucesso.`,
      gameId: game.id,
    })
  }

  const handleRemove = (game: Game) => {
    const confirmed = window.confirm(`Remover o jogo "${game.title}"?`)
    if (!confirmed) return
    removeGame(game.id)
    setFeedback({ type: 'success', message: `"${game.title}" foi removido.` })
  }

  const inputClass =
    'w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30'

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black text-white">Área administrativa</h1>
          <p className="mt-2 text-slate-400">
            Cadastre novos jogos no portal. Os dados ficam salvos neste navegador
            (localStorage).
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetGames()
            setFeedback({
              type: 'success',
              message: 'Dados de exemplo restaurados.',
            })
          }}
          className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          Restaurar dados de exemplo
        </button>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,420px)_1fr]">
        <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
          <h2 className="text-lg font-bold text-white">Adicionar novo jogo</h2>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="title" className="mb-1.5 block text-sm font-medium text-slate-300">
                Título <span className="text-red-400">*</span>
              </label>
              <input
                id="title"
                type="text"
                value={form.title}
                onChange={updateField('title')}
                placeholder="Ex.: Meu Jogo Incrível"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label htmlFor="category" className="mb-1.5 block text-sm font-medium text-slate-300">
                Categoria <span className="text-red-400">*</span>
              </label>
              <select
                id="category"
                value={form.category}
                onChange={updateField('category')}
                className={inputClass}
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="gameUrl" className="mb-1.5 block text-sm font-medium text-slate-300">
                URL do jogo <span className="text-red-400">*</span>
              </label>
              <input
                id="gameUrl"
                type="url"
                value={form.gameUrl}
                onChange={updateField('gameUrl')}
                placeholder="https://exemplo.com/jogo/index.html"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label htmlFor="coverUrl" className="mb-1.5 block text-sm font-medium text-slate-300">
                URL da capa
              </label>
              <input
                id="coverUrl"
                type="url"
                value={form.coverUrl}
                onChange={updateField('coverUrl')}
                placeholder="https://exemplo.com/capa.png"
                className={inputClass}
              />
              <p className="mt-1 text-xs text-slate-500">
                Opcional. Sem capa, o card usa um fundo com a inicial do jogo.
              </p>
            </div>

            <div>
              <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-slate-300">
                Descrição
              </label>
              <textarea
                id="description"
                value={form.description}
                onChange={updateField('description')}
                placeholder="Uma frase curta sobre o jogo (opcional)"
                rows={3}
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-violet-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-400"
            >
              Salvar jogo
            </button>
          </form>

          {feedback ? (
            <div
              role="status"
              className={`mt-4 rounded-xl border px-4 py-3 text-sm ${
                feedback.type === 'success'
                  ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                  : 'border-red-400/30 bg-red-500/10 text-red-200'
              }`}
            >
              {feedback.message}
              {feedback.type === 'success' && feedback.gameId ? (
                <>
                  {' '}
                  <Link
                    to={`/jogo/${feedback.gameId}`}
                    className="font-semibold underline hover:no-underline"
                  >
                    Ver página do jogo
                  </Link>
                </>
              ) : null}
            </div>
          ) : null}
        </section>

        <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-white">Jogos cadastrados</h2>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-slate-300">
              {games.length}
            </span>
          </div>

          {games.length > 0 ? (
            <ul className="mt-5 divide-y divide-white/5">
              {games.map((game) => (
                <li key={game.id} className="flex items-center gap-3 py-3">
                  <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-slate-800">
                    {game.coverUrl ? (
                      <img
                        src={game.coverUrl}
                        alt=""
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-lg font-black text-slate-500">
                        {game.title.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-white">{game.title}</p>
                    <p className="text-xs text-cyan-300">{game.category}</p>
                    <p className="truncate text-xs text-slate-500">{game.gameUrl}</p>
                  </div>
                  <Link
                    to={`/jogo/${game.id}`}
                    className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
                  >
                    Abrir
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleRemove(game)}
                    className="rounded-lg border border-red-400/20 px-3 py-1.5 text-xs font-medium text-red-300 transition hover:bg-red-500/10"
                  >
                    Remover
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 rounded-xl border border-dashed border-white/15 p-6 text-center text-sm text-slate-400">
              Nenhum jogo cadastrado. Use o formulário ao lado para adicionar.
            </p>
          )}
        </section>
      </div>
    </div>
  )
}
