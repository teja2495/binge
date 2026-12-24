import { useId } from 'react'
import type { Show } from '@/features/shows/types'
import { Menu } from '@/shared/ui/Menu'
import { shelfOf } from '../model/entry'
import { useLibraryEntry } from '../model/store'
import type { SavedShow, Shelf } from '../model/types'
import { useShowActions } from '../useShowActions'
import styles from './ShowMenu.module.css'

/** The three dots on a card's poster. */
export function ShowMenu({ show, shelf }: { show: Show | SavedShow; shelf: Shelf }) {
  const id = useId()
  const entry = useLibraryEntry(show.id)
  const { isPending, markShowWatched, setStopped, removeFromList } = useShowActions(show)
  const current = entry && shelfOf(entry)
  const isStarted = current === 'watching' || current === 'stopped'
  const closesMenu = { type: 'button', popoverTarget: id, popoverTargetAction: 'hide' } as const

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
        {/* Cards in In Progress have these as buttons. */}
        {shelf !== 'watching' && current !== 'watched' && (
          <button {...closesMenu} disabled={isPending} onClick={() => void markShowWatched()}>
            {isStarted ? 'Mark all as watched' : 'Mark as Watched'}
          </button>
        )}
        {shelf !== 'watching' && isStarted && (
          <button {...closesMenu} onClick={() => setStopped(current !== 'stopped')}>
            {current === 'stopped' ? 'Resume watching' : 'Stop watching'}
          </button>
        )}
        <button {...closesMenu} onClick={() => removeFromList(shelf)}>
          {shelf === 'want' ? 'Remove from Watchlist' : 'Remove from List'}
        </button>
      </Menu>
    </>
  )
}
