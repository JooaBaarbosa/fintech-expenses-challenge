import { createContext } from 'react'
import type { LoginInput, RegisterInput, User } from '../types/api'

export interface AuthContextValue {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  signIn(input: LoginInput): Promise<void>
  signUp(input: RegisterInput): Promise<void>
  signOut(): void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
