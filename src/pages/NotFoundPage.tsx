import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="grid min-h-[50vh] place-items-center text-center">
      <div>
        <p className="text-5xl">👾</p>
        <h1 className="mt-4 text-3xl font-black text-white">Página não encontrada</h1>
        <p className="mt-2 text-slate-400">
          O endereço acessado não existe neste portal.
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
