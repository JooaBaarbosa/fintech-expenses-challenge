import { createContext } from 'react'
import type { ApiError } from '../api/client'
import type { LoginInput, RegisterInput, User } from '../types/api'

export interface AuthContextValue {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  /** Set when the stored session could not be checked (e.g. API unreachable). */
  sessionError: ApiError | null
  retrySession(): void
  signIn(input: LoginInput): Promise<void>
  signUp(input: RegisterInput): Promise<void>
  signOut(): void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
