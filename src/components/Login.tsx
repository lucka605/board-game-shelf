import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, ArrowRight } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { errorMessage } from '../lib/schemas'
const schema = z.object({
  username: z.string().trim().min(1, 'Username is required.'),
  password: z.string().trim().min(1, 'Password is required.'),
})
export default function Login() {
  const { login, error } = useAuth()
  const [visible, setVisible] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) })
  return (
    <form
      noValidate
      onSubmit={handleSubmit(async (data) => {
        try {
          login(data.username, data.password)
        } catch (cause) {
          setFailure(errorMessage(cause))
        }
      })}
    >
      {(failure || error) && (
        <p role="alert" className="notice error">
          {failure || error}
        </p>
      )}
      <label htmlFor="username">Username</label>
      <input
        id="username"
        autoComplete="username"
        placeholder="Your name at the table"
        {...register('username')}
        aria-invalid={!!errors.username}
        aria-describedby="username-error"
      />
      <span className="field-error" id="username-error">
        {errors.username?.message}
      </span>
      <label htmlFor="password">Password</label>
      <div className="password-input">
        <input
          id="password"
          autoComplete="current-password"
          type={visible ? 'text' : 'password'}
          placeholder="Enter any password"
          {...register('password')}
          aria-invalid={!!errors.password}
          aria-describedby="password-error"
        />
        <button
          type="button"
          className="icon-button"
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      <span className="field-error" id="password-error">
        {errors.password?.message}
      </span>
      <button className="primary full" disabled={isSubmitting}>
        {isSubmitting ? 'Signing in…' : 'Take a seat'}
        <ArrowRight size={18} />
      </button>
      <p className="form-note">
        Demo authentication. Any non-empty username and password work. Please
        don’t use a real password.
      </p>
    </form>
  )
}
