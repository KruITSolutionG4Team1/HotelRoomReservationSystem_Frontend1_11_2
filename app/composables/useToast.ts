export type ToastVariant = 'info' | 'success' | 'warning' | 'error'

export interface ToastOptions {
  id?: string
  title: string
  description?: string
  variant?: ToastVariant
  duration?: number
  closable?: boolean
  icon?: string
  actionLabel?: string
  onAction?: () => void
  loading?: boolean
  disabled?: boolean
}

export interface ToastItem {
  id: string
  title: string
  description?: string
  variant: ToastVariant
  duration: number
  closable: boolean
  icon?: string
  actionLabel?: string
  onAction?: () => void
  loading: boolean
  disabled: boolean
}

const activeTimers = new Map<string, ReturnType<typeof setTimeout>>()
let toastSequence = 0

const clearTimer = (id: string): void => {
  const timer = activeTimers.get(id)
  if (timer) {
    clearTimeout(timer)
    activeTimers.delete(id)
  }
}

export const useToast = () => {
  const toasts = useState<ToastItem[]>('stayzen-toasts', () => [])

  const scheduleDismiss = (toast: ToastItem): void => {
    if (!import.meta.client) return
    clearTimer(toast.id)

    if (toast.duration <= 0 || toast.loading || toast.disabled) return

    const timer = setTimeout(() => {
      dismiss(toast.id)
    }, toast.duration)

    activeTimers.set(toast.id, timer)
  }

  const pause = (id: string): void => {
    clearTimer(id)
  }

  const resume = (id: string): void => {
    const target = toasts.value.find((item) => item.id === id)
    if (target) {
      scheduleDismiss(target)
    }
  }

  const dismiss = (id: string): void => {
    clearTimer(id)
    toasts.value = toasts.value.filter((item) => item.id !== id)
  }

  const clear = (): void => {
    for (const id of activeTimers.keys()) {
      clearTimer(id)
    }
    toasts.value = []
  }

  const show = (options: ToastOptions): string => {
    const id = options.id ?? `stayzen-toast-${Date.now()}-${++toastSequence}`
    const isLoading = options.loading ?? false

    const item: ToastItem = {
      id,
      title: options.title,
      description: options.description,
      variant: options.variant ?? 'info',
      duration: options.duration ?? (isLoading ? 0 : 4000),
      closable: options.closable ?? true,
      icon: options.icon,
      actionLabel: options.actionLabel,
      onAction: options.onAction,
      loading: isLoading,
      disabled: options.disabled ?? false,
    }

    const existingIndex = toasts.value.findIndex((t) => t.id === id)
    if (existingIndex !== -1) {
      toasts.value[existingIndex] = item
    } else {
      toasts.value = [...toasts.value, item]
    }

    scheduleDismiss(item)
    return id
  }

  const update = (id: string, patch: Partial<Omit<ToastOptions, 'id'>>): void => {
    const index = toasts.value.findIndex((item) => item.id === id)
    if (index === -1) return

    const current = toasts.value[index]!
    const nextLoading = patch.loading ?? current.loading
    const nextDuration =
      patch.duration !== undefined
        ? patch.duration
        : current.loading && !nextLoading && current.duration === 0
          ? 4000
          : current.duration

    const updated: ToastItem = {
      ...current,
      ...patch,
      id,
      loading: nextLoading,
      duration: nextDuration,
    }

    const nextList = [...toasts.value]
    nextList[index] = updated
    toasts.value = nextList

    scheduleDismiss(updated)
  }

  const success = (
    title: string,
    description?: string,
    options?: Partial<ToastOptions>,
  ): string => show({ ...options, title, description, variant: 'success' })

  const error = (
    title: string,
    description?: string,
    options?: Partial<ToastOptions>,
  ): string => show({ ...options, title, description, variant: 'error' })

  const warning = (
    title: string,
    description?: string,
    options?: Partial<ToastOptions>,
  ): string => show({ ...options, title, description, variant: 'warning' })

  const info = (
    title: string,
    description?: string,
    options?: Partial<ToastOptions>,
  ): string => show({ ...options, title, description, variant: 'info' })

  const loading = (
    title: string,
    description?: string,
    options?: Partial<ToastOptions>,
  ): string =>
    show({
      ...options,
      title,
      description,
      variant: options?.variant ?? 'info',
      loading: true,
      duration: options?.duration ?? 0,
      closable: options?.closable ?? false,
    })

  return {
    toasts,
    show,
    update,
    dismiss,
    clear,
    pause,
    resume,
    success,
    error,
    warning,
    info,
    loading,
  }
}