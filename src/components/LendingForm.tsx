import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { lendingSchema, today } from '../lib/schemas'
import type { Lending } from '../types/game'
const schema = lendingSchema.options[1].omit({ status: true })
export default function LendingForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (lending: Lending) => Promise<void>
  onCancel: () => void
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { to: '', since: today() },
  })
  return (
    <form
      noValidate
      onSubmit={handleSubmit((data) => onSubmit({ status: 'lent', ...data }))}
    >
      <label htmlFor="borrower">Borrower name</label>
      <input
        id="borrower"
        {...register('to')}
        aria-invalid={!!errors.to}
        aria-describedby="borrower-error"
      />
      <span className="field-error" id="borrower-error">
        {errors.to?.message}
      </span>
      <label htmlFor="since">Lending date</label>
      <input
        id="since"
        type="date"
        max={today()}
        {...register('since')}
        aria-invalid={!!errors.since}
        aria-describedby="since-error"
      />
      <span className="field-error" id="since-error">
        {errors.since?.message}
      </span>
      <div className="form-actions">
        <button type="button" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </button>
        <button className="primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Confirm lending'}
        </button>
      </div>
    </form>
  )
}
