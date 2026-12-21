import type { Game } from '../types'

export const SITE_NAME = 'GameHub'
export const SITE_URL =
  'https://marquinhogsg22444-cyber.github.io/portal-jogos'

export const HOME_TITLE = 'Jogos Online Grátis | Jogue Agora no Navegador'
export const HOME_DESCRIPTION =
  'Jogue os melhores jogos online grátis direto no navegador, sem download. Jogos de tiro, ação, puzzle e mais.'
export const HOME_URL = `${SITE_URL}/`
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`

// Converte caminhos relativos do Vite ('./covers/x.svg' ou '/covers/x.svg')
// em URLs absolutas do site, exigidas pelas tags Open Graph.
export function absoluteUrl(pathOrUrl: string): string {
  try {
    const isAbsolute =
      /^[a-z][a-z\d+.-]*:/i.test(pathOrUrl) || pathOrUrl.startsWith('//')
    if (isAbsolute) return new URL(pathOrUrl, `${SITE_URL}/`).href

    const cleanPath = pathOrUrl.replace(/^\.?\//, '')
    return new URL(cleanPath, `${SITE_URL}/`).href
  } catch {
    return DEFAULT_OG_IMAGE
  }
}

export type SeoData = {
  title: string
  description: string
  url: string
  image: string
}

export function getGameSeo(
  game: Pick<Game, 'id' | 'title' | 'category' | 'coverUrl'>,
): SeoData {
  const title = `${game.title} - Jogue Online Grátis | ${SITE_NAME}`
  const description = `Jogue ${game.title} online grátis no navegador. ${game.category} sem download, direto no seu celular ou computador.`
  const url = `${SITE_URL}/#/jogo/${encodeURIComponent(game.id)}`
  const cover = absoluteUrl(game.coverUrl)

  // Redes sociais não costumam exibir SVG como og:image; nesse caso usamos a
  // imagem padrão do portal (PNG 1200x630).
  const image = /\.svg(\?.*)?$/i.test(cover) ? DEFAULT_OG_IMAGE : cover

  return { title, description, url, image }
}
