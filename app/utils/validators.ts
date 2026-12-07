export const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
export const isRequired = (value: unknown) => String(value ?? '').trim().length > 0
export function isValidPassword(password: string): boolean {
  return password.length >= 8
}