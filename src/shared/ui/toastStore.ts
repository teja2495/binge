import { create } from 'zustand'

export interface ToastAction {
  label: string
  run: () => void
}

interface Toast {
  id: number
  message: string
  action?: ToastAction
}

export const useToastStore = create<{ toast: Toast | null }>(() => ({ toast: null }))

let nextId = 0

export function showToast(message: string, action?: ToastAction): void {
  useToastStore.setState({ toast: { id: ++nextId, message, action } })
}

export function dismissToast(): void {
  useToastStore.setState({ toast: null })
}
