import Layout from './components/Layout'
import './App.css'

import { Link, BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'
import { useAuth } from './hooks/useAuth'
import ProtectedRoute from './components/ProtectedRoute'

import LoginPage from './pages/LoginPage'
import GameShelfPage from './pages/GameShelfPage'
import AddGamePage from './pages/AddGamePage'
import GameDetailsPage from './pages/GameDetailsPage'

function LoginRoute() {
  const { token } = useAuth()

  if (token) {
    return <Navigate to="/" replace />
  }

  return <LoginPage />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public route */}
          <Route path="/login" element={<LoginRoute />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<GameShelfPage />} />
              <Route path="/games/new" element={<AddGamePage />} />
              <Route path="/games/:id" element={<GameDetailsPage />} />
            </Route>
          </Route>

          {/* Unknown URLs */}
          <Route
            path="*"
            element={
              <div className="empty-state">
                <h1>Page not found</h1>
                <p>This path does not lead to a game.</p>
                <Link className="button primary" to="/">
                  Back to collection
                </Link>
              </div>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
