import type { Show } from '@/features/shows/types'
import { BookmarkIcon } from '@/shared/ui/BookmarkIcon'
import { Button } from '@/shared/ui/Button'
import { shelfOf, timesSeen } from '../model/entry'
import { useLibraryEntry, useLibraryStore } from '../model/store'
import type { SavedShow } from '../model/types'
import { useShowActions } from '../useShowActions'
import styles from './ShowActions.module.css'
import { WatchCounter } from './WatchCounter'

/** The buttons on the show page that move a show between lists. Cards use `ShowMenu`. */
export function ShowActions({ show }: { show: Show | SavedShow }) {
  const entry = useLibraryEntry(show.id)
  const changeTimesSeen = useLibraryStore((state) => state.changeTimesSeen)
  const actions = useShowActions(show)
  const shelf = entry && shelfOf(entry)
  const isWanted = entry?.wanted ?? false
  const isWatched = shelf === 'watched'
  const isStarted = isWatched || shelf === 'watching' || shelf === 'stopped'

  return (
    <div className={styles.actions} role="group" aria-label={`Save ${show.name}`}>
      <Button
        className={styles.watchlist}
        aria-pressed={isWanted}
        onClick={() => actions.setWanted(!isWanted)}
      >
        <BookmarkIcon isFilled={isWanted} />
        {isWanted ? 'Saved to Watchlist' : 'Save to Watchlist'}
      </Button>
      {entry && isWatched ? (
        <WatchCounter
          label={show.name}
          times={timesSeen(entry)}
          onChange={(by) => changeTimesSeen(show.id, by)}
          onClear={actions.clearWatched}
        />
      ) : (
        <Button
          variant="primary"
          disabled={actions.isPending}
          onClick={() => void actions.markShowWatched()}
        >
          {isStarted ? 'Mark all as watched' : 'Mark as Watched'}
        </Button>
      )}
      {isStarted && !isWatched && (
        <Button onClick={() => actions.setStopped(shelf !== 'stopped')}>
          {shelf === 'stopped' ? 'Resume watching' : 'Stop watching'}
        </Button>
      )}
      {isStarted && (
        <Button variant="quiet" onClick={actions.remove}>
          Remove from library
        </Button>
      )}
    </div>
  )
}
