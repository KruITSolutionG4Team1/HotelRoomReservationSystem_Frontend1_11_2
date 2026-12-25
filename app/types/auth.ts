







export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  name: string
  email: string
  password: string
  password_confirmation?: string
}

export interface User {
  id: number
  name: string
  email: string
  role?: string
  avatar?: string | null
  created_at?: string
  updated_at?: string
}

export interface AuthResponse {
  user: User
  access_token?: string
  accessToken?: string
  token?: string
  token_type?: string
  expires_in?: number
  message?: string
}

export interface AuthState {
  user: User | null
  accessToken: string | null
  isAuthenticated: boolean
  loading: boolean
}