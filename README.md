# GameHub — Portal de Jogos HTML5

Portal de jogos online grátis que rodam direto no navegador, sem download. Os jogos aparecem em cards 16:9 com capa, categoria, título e botão **Jogar**; a página do jogo exibe o iframe com 80% da altura da tela, botão de tela cheia, abas de instruções/controles/relacionados e histórico de “Jogados recentemente”.

Feito com **Vite + React + TypeScript + Tailwind CSS v4**, roteamento com `HashRouter` e SEO com `react-helmet-async`.

## Requisitos

- [Node.js](https://nodejs.org/) 20.19+ (recomendado 22 LTS ou superior)
- npm

## Rodando localmente

```bash
# 1. Instale as dependências
npm install

# 2. Inicie o servidor de desenvolvimento
npm run dev
```

Abra **http://localhost:5173/** no navegador. O Vite recarrega a página automaticamente ao salvar arquivos (HMR).

### Catálogo InstGame (estático)

O catálogo do InstGame (mais de 100 jogos) fica **dentro do próprio projeto**, no bloco `INSTGAME_GAMES` de `src/data/games.ts`. O portal importa esses dados diretamente, sem `fetch` e sem precisar de servidor local, proxy ou variável de ambiente — funciona igual em desenvolvimento, Vercel e GitHub Pages.

Para atualizar o catálogo quando quiser (opcional), suba o mock server e rode o script de exportação:

```bash
# Instale a CLI globalmente (uma vez)
npm install -g @instgame/cli

# Em um terminal, suba a API mock em http://127.0.0.1:3000
instgame serve

# Em outro terminal, regenere INSTGAME_GAMES em src/data/games.ts
npm run export:instgame
```

O script `scripts/export-instgame.mjs` consulta `/api/categories` e `/api/games`, traduz as categorias para as do portal, ordena a lista e substitui apenas o bloco `INSTGAME_GAMES` (os jogos locais `MOCK_GAMES` não são tocados). A URL da API pode ser trocada com a variável `INSTGAME_API_URL` (padrão `http://127.0.0.1:3000/api`).

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento em `http://localhost:5173` |
| `npm run build` | Checagem de tipos (`tsc -b`) + build de produção em `dist/` |
| `npm run preview` | Serve o build de produção localmente |
| `npm run lint` | Roda o Oxlint |
| `npm run export:instgame` | Exporta o catálogo do mock server local para `src/data/games.ts` |
| `npm run sitemap` | Regera `public/sitemap.xml` com todos os jogos estáticos |
| `npm run deploy` | Publica `dist/` no GitHub Pages (branch `gh-pages`) |

Para testar o build de produção antes de publicar:

```bash
npm run build
npm run preview
```

## Deploy na Vercel

O projeto já inclui o `vercel.json` com o rewrite de SPA (`/(.*)` → `/index.html`). A Vercel detecta o Vite automaticamente:

- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Install Command:** `npm install`

### Pelo painel (recomendado)

1. Acesse [vercel.com/new](https://vercel.com/new) e importe o repositório `marquinhogsg22444-cyber/portal-jogos` do GitHub.
2. Confirme as configurações detectadas (Framework **Vite**, build `npm run build`, output `dist`).
3. Clique em **Deploy**. Cada push na branch `main` gera um novo deploy de produção automaticamente.

### Pela CLI

```bash
# Instale a CLI (uma vez)
npm install -g vercel

# Faça login
vercel login

# Deploy de preview (ambiente de testes)
vercel

# Deploy de produção
vercel --prod
```

## Deploy no GitHub Pages

O projeto também está configurado para o GitHub Pages:

```bash
npm run deploy
```

O script `predeploy` roda o build e o `gh-pages` publica a pasta `dist/` na branch `gh-pages`.

## Estrutura do projeto

```
public/
  covers/            capas SVG dos jogos locais
  games/demo.html    mini-jogos de demonstração
  og-image.png       imagem padrão para Open Graph
  robots.txt         regras para mecanismos de busca
  sitemap.xml        sitemap estático (Home + jogos locais + InstGame)
scripts/
  export-instgame.mjs  exporta o catálogo do mock server para games.ts
  generate-sitemap.mjs regera o sitemap.xml a partir de games.ts
src/
  components/        Layout, GameCard
  context/           GamesContext (jogos locais editáveis no Admin)
  data/              jogos estáticos (games.ts: MOCK_GAMES + INSTGAME_GAMES) e SEO (seo.ts)
  pages/             Home, Game, Categories, Admin
  utils/             histórico de jogos recentes (localStorage)
  App.tsx            rotas (HashRouter)
  main.tsx           entrada React + HelmetProvider
vercel.json          rewrite de SPA para a Vercel
vite.config.ts       Vite + React + Tailwind
```

> O deploy na Vercel e no GitHub Pages não precisa de nenhuma variável de ambiente: o catálogo já está embutido no bundle.

## Rotas

| Rota | Página |
| --- | --- |
| `#/` | Home: busca por título, filtro por categoria, jogados recentemente e catálogo |
| `#/jogo/:id` | Jogo em iframe, tela cheia, abas “Como jogar”, “Controles” e “Jogos relacionados” |
| `#/categorias` | Navegação por categorias |
| `#/admin` | Cadastro/gerenciamento dos jogos locais (salvos no `localStorage`) |
