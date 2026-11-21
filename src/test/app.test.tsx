import { beforeEach, expect, it } from 'vitest'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'
import { AuthProvider } from '../context/AuthContext'
import Login from '../components/Login'
import { useAuth } from '../hooks/useAuth'
import { useGames } from '../hooks/useGames'
import { MemoryRouter } from 'react-router-dom'
import GameForm from '../components/GameForm'
const sessionKey = 'board-game-shelf-session'
function Session() {
  const auth = useAuth()
  return (
    <div>
      {auth.user || 'Signed out'}
      <button onClick={auth.logout}>Sign out</button>
    </div>
  )
}
function Refresh() {
  const { list } = useGames()
  return <button onClick={() => void list()}>Refresh cache</button>
}
beforeEach(() => {
  localStorage.clear()
  window.history.replaceState(null, '', '/login')
})
it('rejects empty login fields with inline errors', async () => {
  render(
    <AuthProvider>
      <Login />
    </AuthProvider>,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Take a seat' }))
  expect(await screen.findByText('Username is required.')).toBeInTheDocument()
  expect(screen.getByText('Password is required.')).toBeInTheDocument()
  expect(localStorage.getItem(sessionKey)).toBeNull()
})
it('accepts non-empty inputs, persists session on remount and logs out', async () => {
  const user = userEvent.setup()
  const view = render(
    <AuthProvider>
      <Login />
      <Session />
    </AuthProvider>,
  )
  await user.type(screen.getByLabelText('Username'), 'Alex')
  await user.type(screen.getByLabelText('Password'), 'demo')
  await user.click(screen.getByRole('button', { name: 'Take a seat' }))
  expect(screen.getByText('Alex')).toBeInTheDocument()
  expect(
    JSON.parse(localStorage.getItem(sessionKey) || '{}').token,
  ).toBeTruthy()
  view.unmount()
  render(
    <AuthProvider>
      <Session />
    </AuthProvider>,
  )
  expect(screen.getByText('Alex')).toBeInTheDocument()
  await user.click(screen.getByText('Sign out'))
  expect(screen.getByText('Signed out')).toBeInTheDocument()
  expect(JSON.parse(localStorage.getItem(sessionKey) || '{}')).toBeNull()
})
it('redirects unauthenticated direct game URLs to login', async () => {
  window.history.replaceState(null, '', '/games/1')
  render(<App />)
  expect(
    await screen.findByRole('heading', { name: 'Welcome to your shelf.' }),
  ).toBeInTheDocument()
  expect(window.location.pathname).toBe('/login')
})
it('recovers malformed saved sessions', () => {
  localStorage.setItem(sessionKey, '{broken')
  render(
    <AuthProvider>
      <Login />
      <Session />
    </AuthProvider>,
  )
  expect(screen.getByText('Signed out')).toBeInTheDocument()
  expect(screen.getByRole('alert')).toHaveTextContent('Could not restore')
})
it('shows field-specific errors in the reusable game form', async () => {
  render(
    <MemoryRouter>
      <GameForm
        onSubmit={async () => {
          throw new Error('Invalid form should never submit')
        }}
      />
    </MemoryRouter>,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Add to my shelf' }))
  expect(
    await screen.findByText('Title must contain 2–60 characters.'),
  ).toBeInTheDocument()
  await userEvent.type(screen.getByLabelText('Game title'), 'Good game')
  await userEvent.clear(screen.getByLabelText('Maximum players'))
  await userEvent.type(screen.getByLabelText('Maximum players'), '1')
  await userEvent.click(screen.getByRole('button', { name: 'Add to my shelf' }))
  expect(
    await screen.findByText('Maximum must be at least the minimum.'),
  ).toBeInTheDocument()
})
it('supports shelf filters, create, edit, rate, lend, return, cancel delete and confirm delete', async () => {
  localStorage.setItem(
    sessionKey,
    JSON.stringify({ user: 'Alex', token: 'test-token' }),
  )
  window.history.replaceState(null, '', '/login')
  const user = userEvent.setup()
  render(
    <>
      <App />
      <Refresh />
    </>,
  )
  await user.click(screen.getByText('Refresh cache'))
  expect(
    await screen.findByRole('heading', { name: 'Your shelf, your stories.' }),
  ).toBeInTheDocument()
  expect(window.location.pathname).toBe('/')
  await waitFor(() =>
    expect(screen.getByRole('heading', { name: 'Catan' })).toBeInTheDocument(),
  )
  await user.type(screen.getByLabelText('Search by title'), 'WONDERS')
  await user.selectOptions(
    screen.getByLabelText('Filter by category'),
    'Strategy',
  )
  await user.type(screen.getByLabelText('Number of players'), '4')
  await user.type(screen.getByLabelText('Maximum duration in minutes'), '60')
  expect(screen.getByRole('heading', { name: '7 Wonders' })).toBeInTheDocument()
  expect(
    screen.queryByRole('heading', { name: 'Catan' }),
  ).not.toBeInTheDocument()
  await user.click(screen.getByText('Reset filters'))
  await user.click(screen.getByRole('link', { name: 'Add a game' }))
  await user.type(screen.getByLabelText('Game title'), 'Test Adventure')
  await user.click(screen.getByRole('button', { name: 'Add to my shelf' }))
  expect(
    await screen.findByRole('heading', { name: 'Test Adventure' }),
  ).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Edit game' }))
  await user.clear(screen.getByLabelText('Game title'))
  await user.type(screen.getByLabelText('Game title'), 'Updated Adventure')
  await user.click(screen.getByRole('button', { name: 'Save changes' }))
  expect(
    await screen.findByRole('heading', { name: 'Updated Adventure' }),
  ).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Rate 5 out of 5' }))
  await waitFor(() =>
    expect(
      screen.getByRole('button', { name: 'Rate 5 out of 5' }),
    ).toHaveAttribute('aria-pressed', 'true'),
  )
  await user.click(screen.getByRole('button', { name: 'Lend to a friend' }))
  await user.type(screen.getByLabelText('Borrower name'), 'Morgan')
  await user.click(screen.getByRole('button', { name: 'Confirm lending' }))
  expect(await screen.findByText('Morgan')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Mark as returned' }))
  expect(await screen.findByText('Ready for game night')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Delete game' }))
  let dialog = screen.getByRole('dialog')
  expect(dialog).toHaveTextContent('Updated Adventure')
  await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
  expect(
    screen.getByRole('heading', { name: 'Updated Adventure' }),
  ).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Delete game' }))
  dialog = screen.getByRole('dialog')
  await user.click(within(dialog).getByRole('button', { name: 'Delete game' }))
  expect(
    await screen.findByText('Updated Adventure was removed from your shelf.'),
  ).toBeInTheDocument()
  expect(
    screen.queryByRole('heading', { name: 'Updated Adventure' }),
  ).not.toBeInTheDocument()
})
it('handles an unknown game ID and invalid URL', async () => {
  localStorage.setItem(
    sessionKey,
    JSON.stringify({ user: 'Alex', token: 'demo' }),
  )
  window.history.replaceState(null, '', '/games/not-a-game')
  const view = render(<App />)
  expect(
    await screen.findByRole('heading', {
      name: 'This game isn’t on the shelf.',
    }),
  ).toBeInTheDocument()
  view.unmount()
  act(() => window.history.replaceState(null, '', '/unknown'))
  render(<App />)
  expect(
    screen.getByRole('heading', { name: 'Page not found' }),
  ).toBeInTheDocument()
})
