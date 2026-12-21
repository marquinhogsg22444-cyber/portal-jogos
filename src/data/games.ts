import type { Game } from '../types'

export const CATEGORIES = [
  'Ação',
  'Puzzle',
  'Corrida',
  'Arcade',
  'Estratégia',
] as const

// Usa o base do Vite ('./' na build) para que capas e jogos locais funcionem
// tanto no dev quanto em subpastas do GitHub Pages.
const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`

const demoUrl = (name: string) =>
  asset(`games/demo.html?game=${encodeURIComponent(name)}`)

export const MOCK_GAMES: Game[] = [
  {
    id: 'neon-runner',
    title: 'Neon Runner',
    category: 'Corrida',
    coverUrl: asset('covers/neon-runner.svg'),
    gameUrl: demoUrl('Neon Runner'),
    description:
      'Corra por uma cidade futurista desviando de obstáculos em alta velocidade.',
  },
  {
    id: 'puzzle-blocks',
    title: 'Puzzle Blocks',
    category: 'Puzzle',
    coverUrl: asset('covers/puzzle-blocks.svg'),
    gameUrl: demoUrl('Puzzle Blocks'),
    description:
      'Encaixe as peças no tabuleiro e limpe linhas completas antes que o espaço acabe.',
  },
  {
    id: 'space-shooter',
    title: 'Space Shooter',
    category: 'Ação',
    coverUrl: asset('covers/space-shooter.svg'),
    gameUrl: demoUrl('Space Shooter'),
    description:
      'Pilote sua nave e destrua ondas de inimigos espaciais neste shooter clássico.',
  },
  {
    id: 'brick-breaker',
    title: 'Brick Breaker',
    category: 'Arcade',
    coverUrl: asset('covers/brick-breaker.svg'),
    gameUrl: demoUrl('Brick Breaker'),
    description:
      'Rebata a bola com a raquete e quebre todos os tijolos da tela.',
  },
  {
    id: 'maze-escape',
    title: 'Maze Escape',
    category: 'Puzzle',
    coverUrl: asset('covers/maze-escape.svg'),
    gameUrl: demoUrl('Maze Escape'),
    description:
      'Encontre a saída do labirinto antes que o tempo termine.',
  },
  {
    id: 'drift-kings',
    title: 'Drift Kings',
    category: 'Corrida',
    coverUrl: asset('covers/drift-kings.svg'),
    gameUrl: demoUrl('Drift Kings'),
    description:
      'Faça derrapagens perfeitas e dispute o melhor tempo nas pistas.',
  },
  {
    id: 'pixel-fighters',
    title: 'Pixel Fighters',
    category: 'Ação',
    coverUrl: asset('covers/pixel-fighters.svg'),
    gameUrl: demoUrl('Pixel Fighters'),
    description:
      'Duelos de luta em pixel art com combos rápidos e golpes especiais.',
  },
  {
    id: 'tower-defense-mini',
    title: 'Tower Defense Mini',
    category: 'Estratégia',
    coverUrl: asset('covers/tower-defense.svg'),
    gameUrl: demoUrl('Tower Defense Mini'),
    description:
      'Construa torres e defenda sua base contra ondas de inimigos.',
  },
  {
    id: 'meu-primeiro-jogo',
    title: 'Meu Primeiro Jogo',
    category: 'Arcade',
    coverUrl: asset('covers/meu-primeiro-jogo.svg'),
    gameUrl: 'https://akseses.orbem.studio/',
    description: 'Meu primeiro jogo adicionado ao portal.',
  },
]
