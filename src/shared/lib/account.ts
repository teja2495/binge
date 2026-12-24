const encoded = import.meta.env.MODE !== 'sites' || typeof document === 'undefined' ? null : document.documentElement.dataset.account
export const account: { id: string, name: string } | null =
  encoded ? JSON.parse(decodeURIComponent(encoded)) : null

export function accountKey(key: string) {
  return account ? key + '.' + account.id : key
}

export function monitorSession() {
  if (!account) return
  async function verify() {
    if (document.hidden) return
    try {
      const response = await fetch('/session', { cache: 'no-store', redirect: 'error' })
      if (response.ok && (await response.json()).id === account?.id) return
    } catch {
      // Reload through the gate if the session can no longer be verified.
    }
    location.reload()
  }
  document.addEventListener('visibilitychange', verify)
  window.addEventListener('pageshow', event => { if (event.persisted) void verify() })
  window.setInterval(verify, 60000)
}
