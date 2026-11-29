export const useDateFormat = (value: string | Date, options: Intl.DateTimeFormatOptions = {}) =>
  new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', ...options }).format(new Date(value))
