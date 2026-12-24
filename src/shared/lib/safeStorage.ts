import { showToast } from '@/shared/ui/toastStore'

/** localStorage that reports a failed save instead of throwing inside a click handler. */
export const safeLocalStorage = {
  getItem: (key: string) => {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  setItem: (key: string, value: string) => {
    try {
      localStorage.setItem(key, value)
    } catch {
      showToast("Your browser couldn't save that change. Export your profile to keep it.")
    }
  },
  removeItem: (key: string) => {
    try {
      localStorage.removeItem(key)
    } catch {
      // Nothing was stored, so there is nothing to remove.
    }
  },
}
