export const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
export const isRequired = (value: unknown) => String(value ?? '').trim().length > 0
