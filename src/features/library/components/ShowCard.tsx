import { memo } from 'react'
import { Link } from 'react-router'
import type { Show } from '@/features/shows/types'
import { formatYears } from '@/shared/lib/format'
import { Poster } from '@/shared/ui/Poster'
import { shelfOf } from '../model/entry'
import { useLibraryEntry } from '../model/store'
import type { SavedShow, Shelf } from '../model/types'
import { NewEpisodeBadge } from './NewEpisodeBadge'
import { PosterRating } from './PosterRating'
import { ShowActions } from './ShowActions'
import styles from './ShowCard.module.css'
import { ShowMenu } from './ShowMenu'
import { ShowProgress } from './ShowProgress'

interface ShowCardProps {
  show: Show | SavedShow
  /** The list the card is on. */
  shelf: Shelf
}

export const ShowCard = memo(function ShowCard({ show, shelf }: ShowCardProps) {
  const entry = useLibraryEntry(show.id)
  const hasStarted = entry && shelfOf(entry) !== 'want'
  // On a finished show, progress would only repeat its title.
  const isFinished = entry && shelfOf(entry) === 'watched'
  const facts = [show.channel, formatYears(show.startYear, show.endYear, show.status)]

  return (
    <li className={styles.card}>
      <Link to={`/shows/${show.id}`} className={styles.link}>
        <span className={styles.poster}>
          <Poster src={show.poster} name={show.name} />
          {hasStarted && !isFinished && <ShowProgress entry={entry} />}
          {entry && <NewEpisodeBadge entry={entry} className={styles.newEpisode} />}
        </span>
        <h3>{show.name}</h3>
      </Link>
      <PosterRating showId={show.id} />
      {entry && <ShowMenu show={show} shelf={shelf} />}
      <p className={styles.facts}>{facts.filter(Boolean).join(', ')}</p>
      {/* The other lists keep their actions in the menu. */}
      {shelf === 'watching' && <ShowActions show={show} size="small" />}
    </li>
  )
})

interface ShowGridProps {
  shows: (Show | SavedShow)[]
  shelf: Shelf
}

export function ShowGrid({ shows, shelf }: ShowGridProps) {
  return (
    <ul className={styles.grid}>
      {shows.map((show) => (
        <ShowCard key={show.id} show={show} shelf={shelf} />
      ))}
    </ul>
  )
}
