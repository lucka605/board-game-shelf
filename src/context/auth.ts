import { createContext } from 'react'
export interface AuthContextType {
  user: string | null
  token: string | null
  error: string | null
  login: (username: string, password: string) => boolean
  logout: () => void
}
export const AuthContext = createContext<AuthContextType | null>(null)
