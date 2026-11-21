import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api, STORAGE_KEY } from '../lib/api'
import { createGameSchema, lendingSchema, today } from '../lib/schemas'
import { filterGames } from '../lib/filterGames'
import type { CreateGame } from '../types/game'
const input: CreateGame = {
  title: 'Wingspan',
  players: { min: 1, max: 5 },
  durationMinutes: 60,
  category: 'Strategy',
  rating: 5,
  lending: { status: 'available' },
}
beforeEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})
describe('persistent collection API', () => {
  it('seeds eight games exactly once and preserves an empty shelf', async () => {
    const games = await api.list()
    expect(games).toHaveLength(8)
    expect(await api.list()).toEqual(games)
    for (const game of games) await api.remove(game.id)
    expect(await api.list()).toEqual([])
  })
  it('creates unique games with ISO timestamps and persists them', async () => {
    const first = await api.create(input)
    const second = await api.create(input)
    expect(first.id).not.toBe(second.id)
    expect(new Date(first.createdAt).toISOString()).toBe(first.createdAt)
    expect(await api.getById(first.id)).toEqual(first)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')).toHaveLength(
      10,
    )
  })
  it('edits and changes ratings while preserving identity and creation time', async () => {
    const game = await api.create(input)
    const updated = await api.update(game.id, {
      title: 'Wingspan Europe',
      rating: 4,
    })
    expect(updated).toMatchObject({
      id: game.id,
      createdAt: game.createdAt,
      title: 'Wingspan Europe',
      rating: 4,
    })
    expect(await api.getById(game.id)).toEqual(updated)
  })
  it('lends and returns a game persistently', async () => {
    const game = await api.create(input)
    await api.update(game.id, {
      lending: { status: 'lent', to: 'Alex', since: today() },
    })
    expect((await api.getById(game.id))?.lending).toEqual({
      status: 'lent',
      to: 'Alex',
      since: today(),
    })
    await api.update(game.id, { lending: { status: 'available' } })
    expect((await api.getById(game.id))?.lending).toEqual({
      status: 'available',
    })
  })
  it('removes a game and reports missing records', async () => {
    await api.remove('1')
    expect(await api.getById('1')).toBeUndefined()
    await expect(api.update('missing', {})).rejects.toThrow('Game not found')
    await expect(api.remove('missing')).rejects.toThrow('Game not found')
  })
  it('rejects invalid creates and updates without modifying storage', async () => {
    await api.list()
    const saved = localStorage.getItem(STORAGE_KEY)
    await expect(api.create({ ...input, title: 'X' })).rejects.toThrow()
    await expect(
      api.update('1', { players: { min: 4, max: 2 } }),
    ).rejects.toThrow()
    expect(localStorage.getItem(STORAGE_KEY)).toBe(saved)
  })
  it.each(['{broken', '{}', '[{"title":"oops"}]'])(
    'preserves corrupt storage and returns a helpful error: %s',
    async (stored) => {
      localStorage.setItem(STORAGE_KEY, stored)
      await expect(api.list()).rejects.toThrow('preserved')
      expect(localStorage.getItem(STORAGE_KEY)).toBe(stored)
    },
  )
  it('reports storage read and write failures', async () => {
    const spy = vi
      .spyOn(Storage.prototype, 'getItem')
      .mockImplementation(() => {
        throw new Error('blocked')
      })
    await expect(api.list()).rejects.toThrow('Could not read')
    spy.mockRestore()
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota')
    })
    await expect(api.create(input)).rejects.toThrow('Could not save')
  })
  it('combines case-insensitive search, category, time and player range filters', async () => {
    const games = await api.list()
    expect(
      filterGames(games, {
        search: ' WONDERS ',
        category: 'Strategy',
        duration: '60',
        players: '4',
      }).map((game) => game.title),
    ).toEqual(['7 Wonders'])
    expect(
      filterGames(games, {
        search: '',
        category: 'Strategy',
        duration: '60',
        players: '4',
      }).map((game) => game.title),
    ).toEqual(['7 Wonders', 'Carcassonne'])
    expect(
      filterGames(games, {
        search: 'catan',
        category: '',
        duration: '60',
        players: '',
      }),
    ).toEqual([])
  })
})
describe('shared validation', () => {
  it.each([
    { title: '' },
    { title: 'a'.repeat(61) },
    { players: { min: 0, max: 2 } },
    { players: { min: 3, max: 2 } },
    { players: { min: 1.5, max: 2 } },
    { durationMinutes: 4 },
    { durationMinutes: 601 },
    { durationMinutes: 5.5 },
    { rating: 0 },
    { rating: 6 },
    { category: 'Other' },
  ])('rejects invalid game fields: %j', (change) => {
    expect(createGameSchema.safeParse({ ...input, ...change }).success).toBe(
      false,
    )
  })
  it.each([
    { status: 'lent', to: '', since: today() },
    { status: 'lent', to: 'A', since: today() },
    { status: 'lent', to: 'a'.repeat(41), since: today() },
    { status: 'lent', to: 'Alex', since: '2026-02-30' },
    { status: 'lent', to: 'Alex', since: '2999-01-01' },
    { status: 'lent', to: 'Alex', since: '' },
  ])('rejects invalid lending data: %j', (data) => {
    expect(lendingSchema.safeParse(data).success).toBe(false)
  })
})
