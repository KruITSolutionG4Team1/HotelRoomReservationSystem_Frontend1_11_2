import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { ToastItem, ToastOptions, ToastType } from '~/types/toast'

const MAX_TOASTS = 5
const DEFAULT_DURATION = 4000

const timers = new Map<string, ReturnType<typeof setTimeout>>()

function createToastId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `toast-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export const useNotificationStore = defineStore('notification', () => {
  const toasts = ref<ToastItem[]>([])

  function removeToast(id: string): void {
    const timer = timers.get(id)
    if (timer) {
      clearTimeout(timer)
      timers.delete(id)
    }

    toasts.value = toasts.value.filter((toast) => toast.id !== id)
  }

  function addToast(type: ToastType, message: string, options: ToastOptions = {}): string {
    const id = createToastId()
    const duration = options.duration ?? DEFAULT_DURATION
    const dismissible = options.dismissible ?? true

    const item: ToastItem = {
      id,
      type,
      title: options.title,
      message,
      duration,
      dismissible,
    }

    // Keep queue bounded so toasts do not flood the screen
    if (toasts.value.length >= MAX_TOASTS) {
      const oldest = toasts.value[0]
      if (oldest) {
        removeToast(oldest.id)
      }
    }

    toasts.value.push(item)

    // Schedule auto-dismiss on client only (SSR-safe)
    if (import.meta.client && duration > 0) {
      const timer = setTimeout(() => {
        removeToast(id)
      }, duration)
      timers.set(id, timer)
    }

    return id
  }

  function clearAll(): void {
    for (const timer of timers.values()) {
      clearTimeout(timer)
    }
    timers.clear()
    toasts.value = []
  }

  return {
    toasts,
    addToast,
    removeToast,
    clearAll,
  }
})