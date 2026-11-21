import { Link } from 'react-router-dom'
import {
  Users,
  Clock,
  ArrowUpRight,
  CheckCircle2,
  Handshake,
} from 'lucide-react'
import type { Game } from '../types/game'
export function GameArt({
  game,
  large = false,
}: {
  game: Game
  large?: boolean
}) {
  return (
    <div
      className={`game-art art-${game.category.toLowerCase()} ${large ? 'large' : ''}`}
      aria-hidden="true"
    >
      <div className="art-grid" />
      <span className="art-symbol">
        {
          {
            Strategy: '♜',
            Family: '✺',
            Party: '✦',
            'Co-op': '◈',
            Abstract: '❖',
          }[game.category]
        }
      </span>
      <div className="box-cover">
        <small>THE TABLETOP COLLECTION</small>
        <strong
          className={
            Math.max(...game.title.split(/\s+/).map((word) => word.length)) > 7
              ? Math.max(
                  ...game.title.split(/\s+/).map((word) => word.length),
                ) > 10
                ? 'very-long-title'
                : 'long-title'
              : undefined
          }
        >
          {game.title}
        </strong>
        <span>
          {game.category.toUpperCase()} · {game.players.min}–{game.players.max}{' '}
          PLAYERS
        </span>
      </div>
    </div>
  )
}
export default function GameCard({ game }: { game: Game }) {
  return (
    <Link to={`/games/${encodeURIComponent(game.id)}`} className="game-card">
      <GameArt game={game} />
      <div className="card-content">
        <div className="card-top">
          <span className="category">{game.category}</span>
          <span className="stars" aria-label={`${game.rating} out of 5 stars`}>
            {'★'.repeat(game.rating)}
            <span className="empty-stars">{'★'.repeat(5 - game.rating)}</span>
          </span>
        </div>
        <h3>
          {game.title}
          <ArrowUpRight size={18} />
        </h3>
        <div className="game-meta">
          <span>
            <Users size={15} />
            {game.players.min}–{game.players.max} players
          </span>
          <span>
            <Clock size={15} />
            {game.durationMinutes} min
          </span>
        </div>
        <div className={`availability ${game.lending.status}`}>
          {game.lending.status === 'available' ? (
            <>
              <CheckCircle2 size={15} /> On the shelf
            </>
          ) : (
            <>
              <Handshake size={15} /> Lent to {game.lending.to}
              <small>Since {game.lending.since}</small>
            </>
          )}
        </div>
      </div>
    </Link>
  )
}
