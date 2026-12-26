export const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
export const isRequired = (value: unknown) => String(value ?? '').trim().length > 0
// Phone number validation
export function isValidPhone(phone: string): boolean {
  const normalizedPhone = phone.replace(/[\s()-]/g, '')

  return /^\+?[0-9]{8,15}$/.test(normalizedPhone)
}

// Password validation (matches backend contract: min 8, upper, lower, number, special)
export function isValidPassword(password: string): boolean {
  return (
    password.length >= 8 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  )
}
