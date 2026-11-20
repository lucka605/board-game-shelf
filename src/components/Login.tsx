import { useContext, useState } from 'react'
import { AuthContext } from '../context/AuthContext'

export default function Login() {
  const auth = useContext(AuthContext)

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  if (!auth) return null

  function handleLogin() {
    const success = auth!.login(username, password)

    if (!success) {
      alert('Username and password are required')
    }
  }

  return (
    <div>
      <h2>Login</h2>

      <input
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button onClick={handleLogin}>
        Login
      </button>
    </div>
  )
}