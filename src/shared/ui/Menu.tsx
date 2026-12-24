import type { ReactNode } from 'react'
import styles from './Menu.module.css'

/** Buttons that open under the one whose `popoverTarget` is this id. The browser handles Escape. */
export function Menu({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div id={id} popover="auto" className={styles.menu}>
      {children}
    </div>
  )
}
