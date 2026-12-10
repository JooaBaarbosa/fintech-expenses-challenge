import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import * as authApi from '../api/auth'
import {
  type ApiError,
  setUnauthorizedHandler,
  toApiError,
  tokenStorage,
} from '../api/client'
import type { AuthResponse, LoginInput, RegisterInput, User } from '../types/api'
import { AuthContext, type AuthContextValue } from './authContextValue'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(() => tokenStorage.get() !== null)
  const [sessionError, setSessionError] = useState<ApiError | null>(null)
  const [restoreAttempt, setRestoreAttempt] = useState(0)

  const signOut = useCallback(() => {
    tokenStorage.clear()
    queryClient.clear()
    setUser(null)
  }, [queryClient])

  useEffect(() => {
    setUnauthorizedHandler(signOut)
    return () => setUnauthorizedHandler(null)
  }, [signOut])

  useEffect(() => {
    if (!tokenStorage.get()) return
    let cancelled = false
    authApi
      .getMe()
      .then((me) => {
        if (!cancelled) setUser(me)
      })
      .catch((error: unknown) => {
        if (cancelled) return
        const apiError = toApiError(error)
        // Only a rejected token ends the session; network errors or a cold-starting API keep it.
        if (apiError.status === 401) tokenStorage.clear()
        else setSessionError(apiError)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [restoreAttempt])

  const retrySession = useCallback(() => {
    setSessionError(null)
    setIsLoading(true)
    setRestoreAttempt((attempt) => attempt + 1)
  }, [])

  const startSession = useCallback((response: AuthResponse) => {
    tokenStorage.set(response.accessToken)
    setUser(response.user)
  }, [])

  const signIn = useCallback(
    async (input: LoginInput) => startSession(await authApi.login(input)),
    [startSession],
  )

  const signUp = useCallback(
    async (input: RegisterInput) => startSession(await authApi.register(input)),
    [startSession],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      sessionError,
      retrySession,
      signIn,
      signUp,
      signOut,
    }),
    [user, isLoading, sessionError, retrySession, signIn, signUp, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
