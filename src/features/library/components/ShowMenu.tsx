import { useId } from 'react'
import type { Show } from '@/features/shows/types'
import type { SavedShow } from '../model/types'
import { useShowActions } from '../useShowActions'
import styles from './ShowMenu.module.css'

/** The three dots on a card's poster. The browser handles opening, closing and Escape. */
export function ShowMenu({ show }: { show: Show | SavedShow }) {
  const id = useId()
  const { remove } = useShowActions(show)

  return (
    <>
      <button
        type="button"
        className={styles.trigger}
        popoverTarget={id}
        aria-label={`More for ${show.name}`}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="3" r="1.5" />
          <circle cx="8" cy="8" r="1.5" />
          <circle cx="8" cy="13" r="1.5" />
        </svg>
      </button>
      <div id={id} popover="auto" className={styles.menu}>
        <button type="button" onClick={remove}>
          Remove from List
        </button>
      </div>
    </>
  )
}
