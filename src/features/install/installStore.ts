import { create } from 'zustand'

/** Chromium's event for offering an install. It isn't in TypeScript's DOM types. */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<unknown>
}

interface InstallState {
  /** Set while the browser is ready to show its own install dialog. */
  promptEvent: InstallPromptEvent | null
}

export const useInstallStore = create<InstallState>(() => ({ promptEvent: null }))

/** Call before rendering, since the browser may offer the install only once, early on. */
export function setUpInstall(): void {
  window.addEventListener('beforeinstallprompt', (event) => {
    // The Profile menu offers it instead of a banner.
    event.preventDefault()
    useInstallStore.setState({ promptEvent: event as InstallPromptEvent })
  })
  window.addEventListener('appinstalled', () => useInstallStore.setState({ promptEvent: null }))

  // Not in development, where saved files would hide changes.
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      // Without it the app still works, only not offline.
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    })
  }
}

/** Opens the browser's install dialog. Each event can do that only once. */
export function promptInstall(): void {
  const { promptEvent } = useInstallStore.getState()
  useInstallStore.setState({ promptEvent: null })
  promptEvent?.prompt().catch(() => {})
}

/** iPhones and iPads have no install dialog, so people add the app from the Share menu. */
export function needsManualInstall(): boolean {
  // iPads call themselves Macs, but no Mac has a touch screen.
  const isApplePhoneOrTablet =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)
  return isApplePhoneOrTablet && !window.matchMedia('(display-mode: standalone)').matches
}
