import { useId } from 'react'
import type { Show } from '@/features/shows/types'
import { Menu } from '@/shared/ui/Menu'
import type { SavedShow, Shelf } from '../model/types'
import { useShowActions } from '../useShowActions'
import styles from './ShowMenu.module.css'

/** The three dots on a card's poster. */
export function ShowMenu({ show, shelf }: { show: Show | SavedShow; shelf: Shelf }) {
  const id = useId()
  const { removeFromList } = useShowActions(show)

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
      <Menu id={id}>
        <button type="button" onClick={() => removeFromList(shelf)}>
          Remove from List
        </button>
      </Menu>
    </>
  )
}
