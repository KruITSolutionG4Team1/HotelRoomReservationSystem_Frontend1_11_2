export interface TurnstileRenderOptions {
  sitekey: string
  theme?: 'light' | 'dark'
  action?: string
  callback?: (token: string) => void
  'expired-callback'?: () => void
  'error-callback'?: (errorCode?: string) => void
}

export interface Turnstile {
  render(container: HTMLElement | string, options: TurnstileRenderOptions): string
  getResponse(widgetId?: string): string | undefined
  reset(widgetId?: string): void
  remove(widgetId?: string): void
}

declare global {
  interface Window {
    turnstile?: Turnstile
  }
}

export {}
