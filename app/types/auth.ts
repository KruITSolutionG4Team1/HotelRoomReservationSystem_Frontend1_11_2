// Roles as returned by the backend auth API (contract confirmed)
export type ApiRole = 'CUSTOMER' | 'STAFF' | 'ADMIN' | 'SUPER_ADMIN'

export type StaffDuty = 'FRONT_DESK' | 'HOUSEKEEPING'

// Roles used across the frontend (navigation, route guards, redirects)
export type PortalRole =
  | 'CUSTOMER'
  | 'STAFF'
  | 'FRONT_DESK'
  | 'HOUSEKEEPING'
  | 'HOTEL_ADMIN'
  | 'SUPER_ADMIN'

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  fullName: string
  email: string
  phone: string
  password: string
}

// Raw user shape returned by /auth/login and /auth/me
export interface ApiUser {
  id: number
  fullName: string
  email: string
  phone: string | null
  role: ApiRole
  staffDuty: StaffDuty | null
  emailVerified: boolean
}

// Frontend user with a portal-compatible role
export interface User {
  id: number
  fullName: string
  email: string
  phone: string | null
  role: PortalRole
  staffDuty: StaffDuty | null
  emailVerified: boolean
}

// Token fields returned by /auth/login and /auth/refresh
export interface AuthTokens {
  accessToken: string
  refreshToken: string
  tokenType: string
  expiresIn: number
  expiresInMs: number
}

// data payload of POST /auth/login
export interface AuthResponse extends AuthTokens {
  user: ApiUser
}

// data payload of POST /auth/register (no tokens — email verification required)
export interface RegisterResponse {
  id: number
  fullName: string
  email: string
  role: ApiRole
  emailVerified: boolean
  message: string
}

export interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  loading: boolean
}
