
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import type { Game } from '../types/game'
import { api } from '../lib/api'

export default function GameShelfPage() {
  const { user, logout } = useAuth()

  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    api.list()
      .then(data => {
        if (active) setGames(data)
      })
      .catch(() => {
        if (active) setError('Could not load games')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <main>
      <h1>BoardGameShelf</h1>
      <p>Welcome, {user}!</p>

      <button onClick={logout}>Logout</button>

      <h2>My Board Games</h2>
      <Link to="/games/new">Add New Game</Link>

      {loading && <p>Loading games...</p>}
      {error && <p role="alert">{error}</p>}

      {!loading && !error && games.length === 0 && (
        <p>No games in your collection.</p>
      )}

      {!loading && !error && games.map(game => (
        <div key={game.id}>
          <h3>
            <Link to={`/games/${game.id}`}>
              {game.title}
            </Link>
          </h3>

          <p>Category: {game.category}</p>
          <p>
            Players: {game.players.min}–{game.players.max}
          </p>
          <p>Duration: {game.durationMinutes} min</p>
          <p>Rating: {game.rating}/5</p>
          <p>Status: {game.lending.status}</p>
          <hr />
        </div>
      ))}
    </main>
  )
}
