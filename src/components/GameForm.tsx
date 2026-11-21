import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { Save } from 'lucide-react'
import { categories, gameFieldsSchema } from '../lib/schemas'
import type { GameFields } from '../lib/schemas'
interface Props {
  initial?: GameFields
  onSubmit: (data: GameFields) => Promise<void>
  onCancel?: () => void
}
export default function GameForm({ initial, onSubmit, onCancel }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<GameFields>({
    resolver: zodResolver(gameFieldsSchema),
    defaultValues: initial ?? {
      title: '',
      players: { min: 2, max: 4 },
      durationMinutes: 30,
      category: 'Strategy',
      rating: 3,
    },
  })
  return (
    <form className="game-form" noValidate onSubmit={handleSubmit(onSubmit)}>
      <div className="form-section-heading">
        <span className="step-number">01</span>
        <div>
          <h2>The essentials</h2>
          <p className="muted">Give this game a place on your shelf.</p>
        </div>
      </div>
      <label htmlFor="title">Game title</label>
      <input
        id="title"
        placeholder="e.g. Wingspan"
        {...register('title')}
        aria-invalid={!!errors.title}
        aria-describedby="title-error"
      />
      <span className="field-error" id="title-error">
        {errors.title?.message}
      </span>
      <div className="form-columns">
        <div>
          <label htmlFor="category">Category</label>
          <select
            id="category"
            {...register('category')}
            aria-describedby="category-error"
          >
            {categories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
          <span className="field-error" id="category-error">
            {errors.category?.message}
          </span>
        </div>
        <div>
          <label htmlFor="rating">Your rating</label>
          <select
            id="rating"
            {...register('rating', { valueAsNumber: true })}
            aria-describedby="rating-error"
          >
            {[1, 2, 3, 4, 5].map((rating) => (
              <option key={rating} value={rating}>
                {'★'.repeat(rating)} · {rating} / 5
              </option>
            ))}
          </select>
          <span className="field-error" id="rating-error">
            {errors.rating?.message}
          </span>
        </div>
      </div>
      <div className="form-section-heading divider">
        <span className="step-number">02</span>
        <div>
          <h2>Around the table</h2>
          <p className="muted">Who’s playing, and how long have you got?</p>
        </div>
      </div>
      <div className="form-columns">
        <div>
          <label htmlFor="min">Minimum players</label>
          <input
            id="min"
            type="number"
            min="1"
            {...register('players.min', { valueAsNumber: true })}
            aria-invalid={!!errors.players?.min}
            aria-describedby="min-error"
          />
          <span className="field-error" id="min-error">
            {errors.players?.min?.message}
          </span>
        </div>
        <div>
          <label htmlFor="max">Maximum players</label>
          <input
            id="max"
            type="number"
            min="1"
            {...register('players.max', { valueAsNumber: true })}
            aria-invalid={!!errors.players?.max}
            aria-describedby="max-error"
          />
          <span className="field-error" id="max-error">
            {errors.players?.max?.message}
          </span>
        </div>
      </div>
      <label htmlFor="duration">
        Playing time <span className="muted">(minutes)</span>
      </label>
      <input
        id="duration"
        type="number"
        min="5"
        max="600"
        {...register('durationMinutes', { valueAsNumber: true })}
        aria-invalid={!!errors.durationMinutes}
        aria-describedby="duration-error"
      />
      <span className="field-error" id="duration-error">
        {errors.durationMinutes?.message}
      </span>
      <div className="form-actions">
        {onCancel ? (
          <button type="button" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </button>
        ) : (
          <Link className="button" to="/">
            Cancel
          </Link>
        )}
        <button className="primary" disabled={isSubmitting}>
          <Save size={17} />
          {isSubmitting
            ? 'Saving…'
            : initial
              ? 'Save changes'
              : 'Add to my shelf'}
        </button>
      </div>
    </form>
  )
}
