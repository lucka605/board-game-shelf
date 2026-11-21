import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Users,
  Clock,
  Handshake,
  CheckCircle2,
  Star,
} from 'lucide-react'
import { useGames } from '../hooks/useGames'
import { errorMessage } from '../lib/schemas'
import type { CreateGame } from '../types/game'
import { GameArt } from '../components/GameCard'
import GameForm from '../components/GameForm'
import LendingForm from '../components/LendingForm'
import ConfirmDialog from '../components/ConfirmDialog'
const ratings = [1, 2, 3, 4, 5] as const
export default function GameDetailsPage() {
  const { id } = useParams()
  const { games, loading, error: loadError, update, remove, list } = useGames()
  const game = games.find((item) => item.id === id)
  const navigate = useNavigate()
  const location = useLocation()
  const [editing, setEditing] = useState(false)
  const [lending, setLending] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState<string>(location.state?.message ?? '')
  async function change(data: Partial<CreateGame>, success: string) {
    if (!game || lock.current) return
    lock.current = true
    setBusy(true)
    setError('')
    try {
      await update(game.id, data)
      setMessage(success)
      setEditing(false)
      setLending(false)
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  if (loading)
    return (
      <div className="loading" role="status">
        Loading game…
      </div>
    )
  if (!game)
    return (
      <div className="empty-state">
        <h1>
          {loadError
            ? 'Could not open your shelf.'
            : 'This game isn’t on the shelf.'}
        </h1>
        <p role={loadError ? 'alert' : undefined}>
          {loadError ||
            'The link may be incorrect, or the game may have been removed.'}
        </p>
        {loadError && (
          <button onClick={() => void list().catch(() => undefined)}>
            Try again
          </button>
        )}
        <Link className="button primary" to="/">
          Back to collection
        </Link>
      </div>
    )
  return (
    <>
      <Link className="back-link" to="/">
        <ArrowLeft size={16} />
        Back to collection
      </Link>
      {message && (
        <p role="status" className="notice success">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="notice error">
          {error}
        </p>
      )}
      <div className="detail-layout">
        <div>
          <GameArt game={game} large />
          <p className="art-caption">A little box. Endless possibilities.</p>
        </div>
        <section className="detail-info">
          <span className="category">{game.category}</span>
          <h1>{game.title}</h1>
          <div className="detail-meta">
            <span>
              <Users />
              {game.players.min}–{game.players.max}
              <small>Players</small>
            </span>
            <span>
              <Clock />
              {game.durationMinutes} min<small>Playing time</small>
            </span>
          </div>
          <div className="rating-block">
            <span className="eyebrow">YOUR PERSONAL RATING</span>
            <div
              className="rating-buttons"
              role="group"
              aria-label="Game rating"
            >
              {ratings.map((rating) => (
                <button
                  className={rating <= game.rating ? 'rated' : ''}
                  key={rating}
                  disabled={busy}
                  aria-label={`Rate ${rating} out of 5`}
                  aria-pressed={rating === game.rating}
                  onClick={() => void change({ rating }, 'Rating updated.')}
                >
                  <Star
                    fill={rating <= game.rating ? 'currentColor' : 'none'}
                  />
                </button>
              ))}
              <span>{game.rating} / 5</span>
            </div>
          </div>
          <section className={`lending-panel ${game.lending.status}`}>
            <h2>
              {game.lending.status === 'available' ? (
                <>
                  <CheckCircle2 />
                  Ready for game night
                </>
              ) : (
                <>
                  <Handshake />
                  Out making memories
                </>
              )}
            </h2>
            {game.lending.status === 'lent' ? (
              <>
                <p>
                  Lent to <strong>{game.lending.to}</strong>
                </p>
                <p className="muted">Since {game.lending.since}</p>
                <button
                  disabled={busy}
                  onClick={() =>
                    void change(
                      { lending: { status: 'available' } },
                      'Game marked as returned. Welcome home!',
                    )
                  }
                >
                  Mark as returned
                </button>
              </>
            ) : lending ? (
              <LendingForm
                onCancel={() => setLending(false)}
                onSubmit={(data) =>
                  change({ lending: data }, 'Lending details saved.')
                }
              />
            ) : (
              <>
                <p>On your shelf and ready for the table.</p>
                <button disabled={busy} onClick={() => setLending(true)}>
                  <Handshake size={16} />
                  Lend to a friend
                </button>
              </>
            )}
          </section>
          <div className="detail-actions">
            <button disabled={busy} onClick={() => setEditing(!editing)}>
              <Pencil size={16} />
              {editing ? 'Close editor' : 'Edit game'}
            </button>
            <button
              className="text-danger"
              disabled={busy}
              onClick={() => setDeleting(true)}
            >
              <Trash2 size={16} />
              Delete game
            </button>
          </div>
          <p className="muted small">
            Added to your collection on{' '}
            {new Date(game.createdAt).toLocaleDateString()}
          </p>
        </section>
      </div>
      {editing && (
        <section className="panel edit-panel">
          <h2>Edit {game.title}</h2>
          <GameForm
            initial={game}
            onCancel={() => setEditing(false)}
            onSubmit={(data) => change(data, 'Game details updated.')}
          />
        </section>
      )}
      {deleting && (
        <ConfirmDialog
          title={game.title}
          busy={busy}
          onCancel={() => setDeleting(false)}
          onConfirm={() => {
            if (lock.current) return
            lock.current = true
            setBusy(true)
            void remove(game.id)
              .then(() =>
                navigate('/', {
                  state: {
                    message: `${game.title} was removed from your shelf.`,
                  },
                }),
              )
              .catch((cause) => {
                setError(errorMessage(cause))
                setDeleting(false)
              })
              .finally(() => {
                lock.current = false
                setBusy(false)
              })
          }}
        />
      )}
    </>
  )
}
