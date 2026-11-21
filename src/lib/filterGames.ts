import type { Game } from '../types/game'
export interface Filters {
  search: string
  category: string
  duration: string
  players: string
}
export function filterGames(games: Game[], filters: Filters) {
  return games.filter(
    (game) =>
      game.title.toLowerCase().includes(filters.search.trim().toLowerCase()) &&
      (!filters.category || game.category === filters.category) &&
      (!filters.duration || game.durationMinutes <= Number(filters.duration)) &&
      (!filters.players ||
        (game.players.min <= Number(filters.players) &&
          game.players.max >= Number(filters.players))),
  )
}
