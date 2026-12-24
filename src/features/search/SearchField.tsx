import type { ComponentProps } from 'react'
import styles from './SearchField.module.css'

export function SearchField(props: ComponentProps<'input'>) {
  return (
    <input
      type="search"
      name="q"
      aria-label="Search TV shows"
      placeholder="Search TV shows"
      autoComplete="off"
      spellCheck={false}
      className={styles.field}
      {...props}
    />
  )
}
