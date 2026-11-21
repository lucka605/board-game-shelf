import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { Dices, LogOut, Library } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { errorMessage } from '../lib/schemas'
export default function Layout() {
  const { user, logout } = useAuth()
  const [error, setError] = useState('')
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="app-header">
        <div className="header-inner">
          <Link to="/" className="brand">
            <span className="brand-icon">
              <Dices />
            </span>
            BoardGameShelf<span className="brand-dot">.</span>
          </Link>
          <nav aria-label="Main navigation">
            <Link className="nav-link" to="/">
              <Library size={17} />
              My collection
            </Link>
          </nav>
          <div className="user-menu">
            <span className="avatar" aria-hidden="true">
              {user?.slice(0, 1).toUpperCase()}
            </span>
            <span className="username">{user}</span>
            <button
              className="icon-button"
              aria-label="Log out"
              title="Log out"
              onClick={() => {
                try {
                  logout()
                } catch (cause) {
                  setError(errorMessage(cause))
                }
              }}
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>
      {error && (
        <p className="notice error" role="alert">
          {error}
        </p>
      )}
      <main id="main" className="page">
        <Outlet />
      </main>
      <footer className="app-footer">
        <span>BoardGameShelf</span>
        <span>Less searching. More playing.</span>
      </footer>
    </>
  )
}
