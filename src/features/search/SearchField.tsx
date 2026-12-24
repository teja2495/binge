import type { ComponentProps } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './SearchField.module.css'

type SearchFieldProps = ComponentProps<'input'> & { isSmall?: boolean }

export function SearchField({ isSmall, ...props }: SearchFieldProps) {
  return (
    <input
      type="search"
      name="q"
      aria-label="Search TV shows"
      placeholder="Search TV shows"
      autoComplete="off"
      spellCheck={false}
      className={cx(styles.field, isSmall && styles.small)}
      {...props}
    />
  )
}
