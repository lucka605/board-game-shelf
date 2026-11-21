import type { ReactNode } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { AuthContext } from './auth'
type Session = { user: string; token: string } | null
function isSession(value: unknown): value is Session {
  return (
    value === null ||
    (typeof value === 'object' &&
      'user' in value &&
      typeof value.user === 'string' &&
      !!value.user.trim() &&
      'token' in value &&
      typeof value.token === 'string' &&
      !!value.token)
  )
}
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession, error] = useLocalStorage<Session>(
    'board-game-shelf-session',
    null,
    isSession,
  )
  function login(username: string, password: string) {
    if (!username.trim() || !password.trim()) return false
    setSession({ user: username.trim(), token: crypto.randomUUID() })
    return true
  }
  function logout() {
    setSession(null)
  }
  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        token: session?.token ?? null,
        error,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
