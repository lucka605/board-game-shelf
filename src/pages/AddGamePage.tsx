import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Dices } from 'lucide-react'
import GameForm from '../components/GameForm'
import { useGames } from '../hooks/useGames'
import { errorMessage } from '../lib/schemas'
export default function AddGamePage() {
  const { create } = useGames()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  return (
    <>
      <Link className="back-link" to="/">
        <ArrowLeft size={16} />
        Back to collection
      </Link>
      <div className="page-heading">
        <div>
          <span className="eyebrow">MAKE ROOM FOR SOMETHING GOOD</span>
          <h1>A new addition.</h1>
          <p className="muted">
            Every great collection grows one game at a time.
          </p>
        </div>
      </div>
      <div className="form-layout">
        <section className="panel">
          {error && (
            <p className="notice error" role="alert">
              {error}
            </p>
          )}
          <GameForm
            onSubmit={async (data) => {
              try {
                const game = await create({
                  ...data,
                  lending: { status: 'available' },
                })
                navigate(`/games/${game.id}`, {
                  state: { message: `${game.title} was added to your shelf.` },
                })
              } catch (cause) {
                setError(errorMessage(cause))
              }
            }}
          />
        </section>
        <aside className="form-aside">
          <Dices size={40} />
          <h2>
            Good games deserve
            <br />a good home.
          </h2>
          <p>
            Keep the details together, find the right game for the crowd, and
            always know who has your favorites.
          </p>
          <span className="eyebrow">LET THE GOOD TIMES ROLL</span>
        </aside>
      </div>
    </>
  )
}
