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

/** The Want to watch and Watched buttons, used on cards and on the show page. */
export function ShowActions({ show, size = 'regular' }: ShowActionsProps) {
  const entry = useLibraryEntry(show.id)
  const actions = useShowActions(show)
  const shelf = entry && shelfOf(entry)
  const isWatched = shelf === 'watched'
  const isStarted = isWatched || shelf === 'watching'

  return (
    <div className={styles.actions} role="group" aria-label={`Save ${show.name}`}>
      {!isStarted && (
        <Button
          size={size}
          aria-pressed={shelf === 'want'}
          onClick={() => actions.setWanted(shelf !== 'want')}
        >
          Want to watch
        </Button>
      )}
      <Button
        size={size}
        variant={size === 'regular' && !isWatched ? 'primary' : 'secondary'}
        aria-pressed={isWatched}
        disabled={actions.isPending}
        onClick={() => (isWatched ? actions.clearWatched() : void actions.markShowWatched())}
      >
        {shelf === 'watching' ? 'Mark all as watched' : 'Watched'}
      </Button>
      {size === 'regular' && isStarted && (
        <Button variant="quiet" onClick={actions.remove}>
          Remove from library
        </Button>
      )}
    </div>
  )
}
