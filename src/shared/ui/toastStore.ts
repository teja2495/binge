import { create } from 'zustand'

export interface ToastAction {
  label: string
  run: () => void
}

interface Toast {
  id: number
  message: string
  action?: ToastAction
  /** Stays until dismissed, for something the person needs time to read. */
  stays: boolean
}

export const useToastStore = create<{ toast: Toast | null }>(() => ({ toast: null }))

let nextId = 0

export function showToast(message: string, action?: ToastAction, stays = false): void {
  useToastStore.setState({ toast: { id: ++nextId, message, action, stays } })
}

/** Hides the message. One that stays only loses its action, which may be out of date by now. */
export function expireToast(): void {
  useToastStore.setState(({ toast }) => ({
    toast: toast?.stays ? { ...toast, action: undefined } : null,
  }))
}

export function dismissToast(): void {
  useToastStore.setState({ toast: null })
}
