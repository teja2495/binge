import type { Show } from '@/features/shows/types'
import { Button } from '@/shared/ui/Button'
import { shelfOf } from '../model/entry'
import { useLibraryEntry } from '../model/store'
import type { SavedShow } from '../model/types'
import { useShowActions } from '../useShowActions'
import styles from './ShowActions.module.css'

interface ShowActionsProps {
  show: Show | SavedShow
  size?: 'regular' | 'small'
}

/** The buttons that move a show between lists, used on cards and on the show page. */
export function ShowActions({ show, size = 'regular' }: ShowActionsProps) {
  const entry = useLibraryEntry(show.id)
  const actions = useShowActions(show)
  const shelf = entry && shelfOf(entry)
  const isWatched = shelf === 'watched'
  const isStarted = isWatched || shelf === 'watching' || shelf === 'stopped'

  return (
    <div className={styles.actions} role="group" aria-label={`Save ${show.name}`}>
      {!isStarted && (
        <Button
          size={size}
          aria-pressed={shelf === 'want'}
          onClick={() => actions.setWanted(shelf !== 'want')}
        >
          Watchlist
        </Button>
      )}
      <Button
        size={size}
        variant={size === 'regular' && !isWatched ? 'primary' : 'secondary'}
        aria-pressed={isWatched}
        disabled={actions.isPending}
        onClick={() => (isWatched ? actions.clearWatched() : void actions.markShowWatched())}
      >
        {isStarted && !isWatched ? 'Mark all as watched' : 'Watched'}
      </Button>
      {isStarted && !isWatched && (
        <Button size={size} onClick={() => actions.setStopped(shelf !== 'stopped')}>
          {shelf === 'stopped' ? 'Resume watching' : 'Stop watching'}
        </Button>
      )}
      {size === 'regular' && isStarted && (
        <Button variant="quiet" onClick={actions.remove}>
          Remove from library
        </Button>
      )}
    </div>
  )
}
