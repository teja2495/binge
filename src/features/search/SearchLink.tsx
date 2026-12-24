import type { ReactNode } from 'react'
import { SEARCH_FIELD_ID } from './SearchField'
import styles from './SearchLink.module.css'

/** Reads like a link, and puts the cursor in the header's search bar. */
export function SearchLink({ children }: { children: ReactNode }) {
  return (
    <button
      type="button"
      className={styles.link}
      onClick={() => document.getElementById(SEARCH_FIELD_ID)?.focus()}
    >
      {children}
    </button>
  )
}
