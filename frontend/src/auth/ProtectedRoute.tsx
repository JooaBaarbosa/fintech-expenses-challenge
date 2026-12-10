import { Navigate, Outlet, useLocation } from 'react-router'
import { ErrorMessage } from '../components/ErrorMessage'
import { useAuth } from './useAuth'

export function ProtectedRoute() {
  const { isAuthenticated, isLoading, sessionError, retrySession } = useAuth()
  const location = useLocation()

  if (isLoading) return <p className="page-status">Carregando...</p>
  if (sessionError) {
    return (
      <div className="auth-page">
        <div className="card auth-card">
          <ErrorMessage error={sessionError} title="Não foi possível conectar ao servidor" />
          <button type="button" className="button" onClick={retrySession}>
            Tentar novamente
          </button>
        </div>
      </div>
    )
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}
