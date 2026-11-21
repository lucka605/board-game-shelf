import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Plus,
  Search,
  SlidersHorizontal,
  Library,
  Handshake,
  Star,
  ArrowRight,
} from 'lucide-react'
import { useGames } from '../hooks/useGames'
import { categories } from '../lib/schemas'
import { filterGames } from '../lib/filterGames'
import GameCard from '../components/GameCard'
const defaults = { search: '', category: '', duration: '', players: '' }
export default function GameShelfPage() {
  const { games, loading, error, list } = useGames()
  const [filters, setFilters] = useState(defaults)
  const location = useLocation()
  const filtered = useMemo(() => filterGames(games, filters), [games, filters])
  const lent = games.filter((game) => game.lending.status === 'lent').length
  const active = Object.values(filters).some(Boolean)
  return (
    <>
      <section className="page-heading">
        <div>
          <span className="eyebrow">A HOME FOR EVERY GAME</span>
          <h1>
            Your shelf, your stories<span className="brand-dot">.</span>
          </h1>
          <p className="muted">
            A collection of good times, just waiting to happen.
          </p>
        </div>
        <Link className="button primary" to="/games/new">
          <Plus size={18} />
          Add a game
        </Link>
      </section>
      {location.state?.message && (
        <p role="status" className="notice success">
          {String(location.state.message)}
        </p>
      )}
      <section className="stats" aria-label="Collection summary">
        <div>
          <span className="stat-icon">
            <Library />
          </span>
          <div>
            <strong>{games.length}</strong>
            <span>Games collected</span>
          </div>
        </div>
        <div>
          <span className="stat-icon teal">
            <Handshake />
          </span>
          <div>
            <strong>{lent}</strong>
            <span>Out with friends</span>
          </div>
        </div>
        <div>
          <span className="stat-icon gold">
            <Star />
          </span>
          <div>
            <strong>
              {games.length
                ? (
                    games.reduce((sum, game) => sum + game.rating, 0) /
                    games.length
                  ).toFixed(1)
                : '—'}
              <small> / 5</small>
            </strong>
            <span>Average rating</span>
          </div>
        </div>
        <div className="stat-note">
          <span>THE BEST PLAN?</span>
          <strong>One more round.</strong>
          <ArrowRight />
        </div>
      </section>
      <section className="collection-toolbar" aria-label="Search and filters">
        <div className="section-title">
          <h2>
            The collection <span>{games.length}</span>
          </h2>
          <span className="muted">Find your next favorite evening</span>
        </div>
        <div className="filters">
          <div className="search-input">
            <Search size={18} />
            <input
              aria-label="Search by title"
              placeholder="Search your games…"
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
            />
          </div>
          <SlidersHorizontal size={18} className="filter-icon" />
          <select
            aria-label="Filter by category"
            value={filters.category}
            onChange={(e) =>
              setFilters({ ...filters, category: e.target.value })
            }
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
          <input
            className="numeric-filter"
            type="number"
            min="1"
            step="1"
            aria-label="Number of players"
            placeholder="Players"
            value={filters.players}
            onChange={(e) =>
              setFilters({ ...filters, players: e.target.value })
            }
          />
          <input
            className="numeric-filter"
            type="number"
            min="5"
            max="600"
            aria-label="Maximum duration in minutes"
            placeholder="Max minutes"
            value={filters.duration}
            onChange={(e) =>
              setFilters({ ...filters, duration: e.target.value })
            }
          />
        </div>
      </section>
      <div className="result-count" role="status">
        {loading
          ? 'Opening your shelf…'
          : `${filtered.length} ${filtered.length === 1 ? 'game' : 'games'} on display`}
        {active && (
          <button className="text-button" onClick={() => setFilters(defaults)}>
            Reset filters
          </button>
        )}
      </div>
      {error && (
        <div className="notice error" role="alert">
          {error}
          <button onClick={() => void list().catch(() => undefined)}>
            Try again
          </button>
        </div>
      )}
      {loading ? (
        <div className="loading" role="status">
          <span className="spinner" />
          Getting the table ready…
        </div>
      ) : (
        !error &&
        (filtered.length ? (
          <div className="game-grid">
            {filtered.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Library size={40} />
            <h2>
              {games.length
                ? 'No games match this combination.'
                : 'Your next adventure belongs here.'}
            </h2>
            <p>
              {games.length
                ? 'Try a different search or give your filters a fresh start.'
                : 'Add your first game and start building a shelf of good memories.'}
            </p>
            {active ? (
              <button onClick={() => setFilters(defaults)}>
                Reset filters
              </button>
            ) : (
              <Link className="button primary" to="/games/new">
                Add your first game
              </Link>
            )}
          </div>
        ))
      )}
    </>
  )
}
