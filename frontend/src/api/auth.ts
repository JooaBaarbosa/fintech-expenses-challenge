import type {
  ApiResponse,
  AuthResponse,
  LoginInput,
  RegisterInput,
  User,
} from '../types/api'
import { api } from './client'

export async function login(input: LoginInput): Promise<AuthResponse> {
  const { data } = await api.post<ApiResponse<AuthResponse>>('/auth/login', input)
  return data.data
}

export async function register(input: RegisterInput): Promise<AuthResponse> {
  const { data } = await api.post<ApiResponse<AuthResponse>>('/auth/register', input)
  return data.data
}

export async function getMe(): Promise<User> {
  const { data } = await api.get<ApiResponse<User>>('/users/me')
  return data.data
}
