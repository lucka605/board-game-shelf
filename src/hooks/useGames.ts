import { useEffect, useSyncExternalStore } from 'react'
import { api } from '../lib/api'
import { errorMessage } from '../lib/schemas'
import type { Game, CreateGame } from '../types/game'
type Snapshot = {
  games: Game[]
  loading: boolean
  error: string | null
  loaded: boolean
}
let snapshot: Snapshot = {
  games: [],
  loading: true,
  error: null,
  loaded: false,
}
let pending: Promise<Game[]> | null = null
const listeners = new Set<() => void>()
function emit(change: Partial<Snapshot>) {
  snapshot = { ...snapshot, ...change }
  listeners.forEach((listener) => listener())
}
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
async function list(): Promise<Game[]> {
  if (pending) return pending
  emit({ loading: true, error: null })
  pending = api
    .list()
    .then((games) => {
      emit({ games, loaded: true })
      return games
    })
    .catch((cause) => {
      emit({ error: errorMessage(cause) })
      throw cause
    })
    .finally(() => {
      pending = null
      emit({ loading: false })
    })
  return pending
}
async function mutate<T>(
  operation: () => Promise<T>,
  reconcile: (value: T) => Game[],
): Promise<T> {
  try {
    const result = await operation()
    emit({ games: reconcile(result), error: null })
    return result
  } catch (cause) {
    emit({ error: errorMessage(cause) })
    throw cause
  }
}
const actions = {
  list,
  async getById(id: string) {
    if (!snapshot.loaded) await list()
    return snapshot.games.find((game) => game.id === id)
  },
  create: (data: CreateGame) =>
    mutate(
      () => api.create(data),
      (game) => [...snapshot.games, game],
    ),
  update: (id: string, data: Partial<CreateGame>) =>
    mutate(
      () => api.update(id, data),
      (game) => snapshot.games.map((item) => (item.id === id ? game : item)),
    ),
  remove: (id: string) =>
    mutate(
      () => api.remove(id),
      () => snapshot.games.filter((game) => game.id !== id),
    ),
}
export function useGames() {
  const state = useSyncExternalStore(subscribe, () => snapshot)
  useEffect(() => {
    if (!snapshot.loaded) void list().catch(() => undefined)
  }, [])
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key === 'board-game-shelf-games' || event.key === null)
        void list().catch(() => undefined)
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  return { ...state, ...actions }
}
