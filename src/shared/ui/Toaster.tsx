import { useEffect } from 'react'
import { Button } from './Button'
import styles from './Toaster.module.css'
import { dismissToast, expireToast, useToastStore } from './toastStore'

const VISIBLE_MS = 8_000

export function Toaster() {
  const toast = useToastStore((state) => state.toast)

  const id = toast?.id

  useEffect(() => {
    if (id === undefined) return
    const timer = setTimeout(expireToast, VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [id])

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
