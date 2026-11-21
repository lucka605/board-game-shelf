import { z } from 'zod'
import type { Game, CreateGame } from '../types/game'
import { createGameSchema, storedGameSchema } from './schemas'
export const STORAGE_KEY = 'board-game-shelf-games'
const initialGames: Game[] = [
  {
    id: '1',
    title: '7 Wonders',
    players: { min: 2, max: 7 },
    durationMinutes: 30,
    category: 'Strategy',
    rating: 5,
    lending: { status: 'available' },
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: '2',
    title: 'Catan',
    players: { min: 3, max: 4 },
    durationMinutes: 90,
    category: 'Strategy',
    rating: 5,
    lending: { status: 'available' },
    createdAt: '2026-01-02T00:00:00.000Z',
  },
  {
    id: '3',
    title: 'Dixit',
    players: { min: 3, max: 6 },
    durationMinutes: 30,
    category: 'Family',
    rating: 4,
    lending: { status: 'available' },
    createdAt: '2026-01-03T00:00:00.000Z',
  },
  {
    id: '4',
    title: 'Pandemic',
    players: { min: 2, max: 4 },
    durationMinutes: 45,
    category: 'Co-op',
    rating: 5,
    lending: { status: 'available' },
    createdAt: '2026-01-04T00:00:00.000Z',
  },
  {
    id: '5',
    title: 'Azul',
    players: { min: 2, max: 4 },
    durationMinutes: 45,
    category: 'Abstract',
    rating: 4,
    lending: { status: 'available' },
    createdAt: '2026-01-05T00:00:00.000Z',
  },
  {
    id: '6',
    title: 'Codenames',
    players: { min: 2, max: 8 },
    durationMinutes: 15,
    category: 'Party',
    rating: 4,
    lending: { status: 'available' },
    createdAt: '2026-01-06T00:00:00.000Z',
  },
  {
    id: '7',
    title: 'Ticket to Ride',
    players: { min: 2, max: 5 },
    durationMinutes: 60,
    category: 'Family',
    rating: 5,
    lending: { status: 'available' },
    createdAt: '2026-01-07T00:00:00.000Z',
  },
  {
    id: '8',
    title: 'Carcassonne',
    players: { min: 2, max: 5 },
    durationMinutes: 45,
    category: 'Strategy',
    rating: 4,
    lending: { status: 'available' },
    createdAt: '2026-01-08T00:00:00.000Z',
  },
]

function saveGames(games: Game[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(games))
  } catch {
    throw new Error(
      'Could not save your collection. Check browser storage permissions or available space.',
    )
  }
}
function readGames(): Game[] {
  let stored: string | null
  try {
    stored = localStorage.getItem(STORAGE_KEY)
  } catch {
    throw new Error(
      'Could not read your collection. Allow browser storage and try again.',
    )
  }
  if (stored === null) {
    saveGames(initialGames)
    return structuredClone(initialGames)
  }
  try {
    const games = z.array(storedGameSchema).parse(JSON.parse(stored))
    if (new Set(games.map((game) => game.id)).size !== games.length)
      throw new Error('Duplicate game identifiers')
    return games
  } catch {
    throw new Error(
      'Your saved collection is invalid or damaged. It has been preserved. Export or repair the board-game-shelf-games localStorage entry before retrying.',
    )
  }
}
export const api = {
  async list(): Promise<Game[]> {
    return readGames()
  },
  async getById(id: string): Promise<Game | undefined> {
    return readGames().find((game) => game.id === id)
  },
  async create(data: CreateGame): Promise<Game> {
    const validated = createGameSchema.parse(data)
    const games = readGames()
    const game: Game = {
      ...validated,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    saveGames([...games, game])
    return game
  },
  async update(id: string, data: Partial<CreateGame>): Promise<Game> {
    const games = readGames()
    const existing = games.find((game) => game.id === id)
    if (!existing) throw new Error('Game not found.')
    const game: Game = {
      ...createGameSchema.parse({ ...existing, ...data }),
      id,
      createdAt: existing.createdAt,
    }
    saveGames(games.map((item) => (item.id === id ? game : item)))
    return game
  },
  async remove(id: string): Promise<void> {
    const games = readGames()
    if (!games.some((game) => game.id === id))
      throw new Error('Game not found.')
    saveGames(games.filter((game) => game.id !== id))
  },
}
