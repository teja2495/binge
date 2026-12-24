import { useEffect } from 'react'
import { Button } from './Button'
import styles from './Toaster.module.css'
import { dismissToast, useToastStore } from './toastStore'

const VISIBLE_MS = 8_000

export function Toaster() {
  const toast = useToastStore((state) => state.toast)

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(dismissToast, VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [toast])

  return (
    <div className={styles.region} role="status">
      {toast && (
        <div className={styles.toast} key={toast.id}>
          <span>{toast.message}</span>
          {toast.action && (
            <Button
              variant="primary"
              size="small"
              className={styles.action}
              onClick={() => {
                dismissToast()
                toast.action?.run()
              }}
            >
              {toast.action.label}
            </Button>
          )}
          <button
            type="button"
            className={styles.close}
            aria-label="Dismiss message"
            onClick={dismissToast}
          >
            ×
          </button>
        </div>
      )}
    </div>
  )
}
