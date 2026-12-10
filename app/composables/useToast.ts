import type { Toast, ToastType } from '~/types/toast'

export const useToast = () => {
  const toasts = useState<Toast[]>('hotel-toasts', () => [])

  let nextId = 1

  const remove = (id: number) => {
    toasts.value = toasts.value.filter(
      toast => toast.id !== id
    )
  }

  const add = (
    message: string,
    type: ToastType,
    duration = 3000
  ) => {
    const id = nextId++

    toasts.value.push({
      id,
      message,
      type
    })

    if (import.meta.client && duration > 0) {
      setTimeout(() => {
        remove(id)
      }, duration)
    }
  }

  return {
    toasts,

    success: (message: string, duration?: number) =>
      add(message, 'success', duration),

    error: (message: string, duration?: number) =>
      add(message, 'error', duration),

    warning: (message: string, duration?: number) =>
      add(message, 'warning', duration),

    info: (message: string, duration?: number) =>
      add(message, 'info', duration),

    remove
  }
}