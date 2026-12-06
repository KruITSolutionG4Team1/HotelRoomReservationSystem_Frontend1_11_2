import { useNotificationStore } from '~/stores/notificationStore'
import type { ToastOptions, ToastType } from '~/types/toast'

export function useToast() {
  const store = useNotificationStore()

  return {
    show: (type: ToastType, message: string, options?: ToastOptions) =>
      store.addToast(type, message, options),

    success: (message: string, options?: ToastOptions) =>
      store.addToast('success', message, options),

    error: (message: string, options?: ToastOptions) =>
      store.addToast('error', message, { duration: 6000, ...options }),

    warning: (message: string, options?: ToastOptions) =>
      store.addToast('warning', message, options),

    info: (message: string, options?: ToastOptions) =>
      store.addToast('info', message, options),

    dismiss: (id: string) => store.removeToast(id),

    clear: () => store.clearAll(),
  }
}