'use client'

import { toast } from 'sonner'

export interface ToastApi {
  success: (message: string) => void
  error: (message: string) => void
  info: (message: string) => void
}

// Stable object (module-level): consumers can safely list it in hook dependency arrays.
const api: ToastApi = {
  success: (message) => void toast.success(message),
  error: (message) => void toast.error(message),
  info: (message) => void toast.info(message),
}

export function useToast(): ToastApi {
  return api
}
