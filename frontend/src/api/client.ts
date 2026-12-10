import axios, { AxiosError } from 'axios'
import type { ApiErrorBody } from '../types/api'

const TOKEN_KEY = 'fintech.token'

export const tokenStorage = {
  get(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  },
  set(token: string): void {
    try {
      localStorage.setItem(TOKEN_KEY, token)
    } catch {
      // Storage unavailable (private mode); the session lasts until reload.
    }
  },
  clear(): void {
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch {
      // Nothing to clear when storage is unavailable.
    }
  },
}

export class ApiError extends Error {
  readonly status: number
  readonly messages: string[]

  constructor(status: number, messages: string[]) {
    super(messages.join('\n'))
    this.name = 'ApiError'
    this.status = status
    this.messages = messages
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error
  if (error instanceof AxiosError) {
    if (!error.response) return new ApiError(0, ['Could not reach the server'])
    const body = error.response.data as Partial<ApiErrorBody> | undefined
    const message = body?.message ?? error.message
    return new ApiError(
      error.response.status,
      Array.isArray(message) ? message : [message],
    )
  }
  return new ApiError(0, ['Unexpected error'])
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000',
})

api.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let onUnauthorized: (() => void) | null = null

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler
}

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const apiError = toApiError(error)
    const isAuthRequest =
      error instanceof AxiosError && error.config?.url?.startsWith('/auth/')
    if (apiError.status === 401 && !isAuthRequest) onUnauthorized?.()
    return Promise.reject(apiError)
  },
)
