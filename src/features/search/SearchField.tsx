import type { ComponentProps } from 'react'
import styles from './SearchField.module.css'

export const SEARCH_FIELD_ID = 'search-shows'

export function SearchField(props: ComponentProps<'input'>) {
  return (
    <input
      id={SEARCH_FIELD_ID}
      type="search"
      name="q"
      aria-label="Search TV shows"
      placeholder="Search TV shows"
      autoComplete="off"
      enterKeyHint="search"
      spellCheck={false}
      className={styles.field}
      {...props}
    />
  )
}
