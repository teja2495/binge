import { shelfOf } from '@/features/library/model/entry'
import { useLibraryEntry } from '@/features/library/model/store'
import { useShowActions } from '@/features/library/useShowActions'
import type { Show } from '@/features/shows/types'
import { Button } from '@/shared/ui/Button'
import styles from './QuickSearch.module.css'

/** Saves a show straight from the search popup. Pressing a button again undoes it. */
export function ResultActions({ show }: { show: Show }) {
  const entry = useLibraryEntry(show.id)
  const actions = useShowActions(show)
  const shelf = entry && shelfOf(entry)
  const isWatched = shelf === 'watched'
  const isWanted = shelf === 'want'

  return (
    <div className={styles.actions} role="group" aria-label={`Save ${show.name}`}>
      <Button
        size="small"
        aria-pressed={isWatched}
        disabled={actions.isPending}
        onClick={() => (isWatched ? actions.clearWatched() : void actions.markShowWatched())}
      >
        {isWatched ? 'Watched' : 'Mark as Watched'}
      </Button>
      {/* A show that's been started is already on another list. */}
      {(!shelf || isWanted) && (
        <Button size="small" aria-pressed={isWanted} onClick={() => actions.setWanted(!isWanted)}>
          {isWanted ? 'On Watchlist' : 'Add to Watchlist'}
        </Button>
      )}
    </div>
  )
}
