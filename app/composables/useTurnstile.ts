import type { TurnstileRenderOptions } from '~/types/turnstile'

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

let scriptPromise: Promise<void> | null = null

function loadTurnstileScript(): Promise<void> {
  if (import.meta.server || typeof window === 'undefined') return Promise.resolve()
  if (window.turnstile) return Promise.resolve()

  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script')
      script.src = SCRIPT_URL
      script.async = true
      script.defer = true
      script.onload = () => resolve()
      script.onerror = () => {
        scriptPromise = null
        reject(new Error('Unable to load Cloudflare Turnstile.'))
      }
      document.head.appendChild(script)
    })
  }

  return scriptPromise
}

export const useTurnstile = () => {
  const config = useRuntimeConfig()
  const siteKey = computed(() => String(config.public.turnstileSiteKey || '').trim())
  const isConfigured = computed(() => siteKey.value.length > 0)

  async function render(
    container: HTMLElement,
    options: Omit<TurnstileRenderOptions, 'sitekey'> & { sitekey?: string },
  ): Promise<string> {
    await loadTurnstileScript()

    if (!window.turnstile) {
      throw new Error('Unable to load Cloudflare Turnstile.')
    }

    const { sitekey, ...rest } = options
    return window.turnstile.render(container, {
      sitekey: sitekey ?? siteKey.value,
      ...rest,
    })
  }

  function getResponse(widgetId?: string): string | undefined {
    return window.turnstile?.getResponse(widgetId)
  }

  function reset(widgetId?: string): void {
    window.turnstile?.reset(widgetId)
  }

  return {
    siteKey,
    isConfigured,
    render,
    getResponse,
    reset,
  }
}
