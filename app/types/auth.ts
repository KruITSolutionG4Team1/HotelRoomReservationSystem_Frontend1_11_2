/** Roles returned by the backend. */
export type AuthRole =
  | 'CUSTOMER'
  | 'STAFF'
  | 'ADMIN'
  | 'SUPER_ADMIN'

/** Staff duties returned by the backend. */
export type StaffDuty =
  | 'FRONT_DESK'
  | 'HOUSEKEEPING'

/** Login credentials. */
export interface LoginRequest {
  email: string
  password: string
  rememberMe?: boolean
}

/** Registration request. */
export interface RegisterRequest {
  fullName: string
  email: string
  password: string
  phoneNumber?: string
}

/** Authenticated user. */
export interface AuthUser {
  id: string | number
  fullName: string
  email: string
  role: AuthRole
  duty?: StaffDuty | null
  phoneNumber?: string | null
  emailVerified?: boolean
}

/** Authentication response. */
export interface AuthResponse {
  user: AuthUser
  token: string
  refreshToken?: string
}

/** Forgot password request. */
export interface ForgotPasswordRequest {
  email: string
}

/** Reset password request. */
export interface ResetPasswordRequest {
  token: string
  password: string
  passwordConfirmation: string
}