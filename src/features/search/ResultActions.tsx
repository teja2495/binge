import { shelfOf } from '@/features/library/model/entry'
import { useLibraryEntry } from '@/features/library/model/store'
import { useShowActions } from '@/features/library/useShowActions'
import type { Show } from '@/features/shows/types'
import { BookmarkIcon } from '@/shared/ui/BookmarkIcon'
import styles from './QuickSearch.module.css'

/** Saves a show straight from the search popup. Pressing a button again undoes it. */
export function ResultActions({ show }: { show: Show }) {
  const entry = useLibraryEntry(show.id)
  const actions = useShowActions(show)
  const shelf = entry && shelfOf(entry)
  const isWatched = shelf === 'watched'
  const isWanted = entry?.wanted ?? false

  return (
    <div className={styles.actions} role="group" aria-label={`Save ${show.name}`}>
      <button
        type="button"
        className={styles.action}
        aria-label="Watchlist"
        aria-pressed={isWanted}
        title={isWanted ? 'Remove from Watchlist' : 'Save to Watchlist'}
        onClick={() => actions.setWanted(!isWanted)}
      >
        <BookmarkIcon isFilled={isWanted} />
      </button>
      <button
        type="button"
        className={styles.action}
        aria-label="Watched"
        aria-pressed={isWatched}
        title={isWatched ? 'Mark as not watched' : 'Mark as watched'}
        disabled={actions.isPending}
        onClick={() => (isWatched ? actions.clearWatched() : void actions.markShowWatched())}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      </button>
    </div>
  )
}
