import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { getMe } from '../api/auth'
import { ApiError, tokenStorage } from '../api/client'
import { AuthProvider } from './AuthContext'
import { useAuth } from './useAuth'

vi.mock('../api/auth', () => ({
  getMe: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
}))

function SessionProbe() {
  const { isLoading, isAuthenticated, sessionError } = useAuth()
  if (isLoading) return <p>loading</p>
  return <p>{sessionError ? 'session-error' : isAuthenticated ? 'signed-in' : 'signed-out'}</p>
}

function renderProvider() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AuthProvider>
        <SessionProbe />
      </AuthProvider>
    </QueryClientProvider>,
  )
}

describe('AuthProvider session restore', () => {
  beforeEach(() => {
    tokenStorage.set('stored-token')
  })

  afterEach(() => {
    tokenStorage.clear()
    vi.mocked(getMe).mockReset()
  })

  it('keeps the stored token when the server cannot be reached', async () => {
    vi.mocked(getMe).mockRejectedValue(new ApiError(0, ['Could not reach the server']))
    renderProvider()
    expect(await screen.findByText('session-error')).toBeInTheDocument()
    expect(tokenStorage.get()).toBe('stored-token')
  })

  it('clears the stored token when the API rejects it with 401', async () => {
    vi.mocked(getMe).mockRejectedValue(new ApiError(401, ['Invalid or missing token']))
    renderProvider()
    expect(await screen.findByText('signed-out')).toBeInTheDocument()
    expect(tokenStorage.get()).toBeNull()
  })
})
