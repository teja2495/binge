import { memo } from 'react'
import { Link } from 'react-router'
import type { Show } from '@/features/shows/types'
import { formatYears } from '@/shared/lib/format'
import { Poster } from '@/shared/ui/Poster'
import { shelfOf } from '../model/entry'
import { useLibraryEntry } from '../model/store'
import type { SavedShow } from '../model/types'
import { ShowActions } from './ShowActions'
import styles from './ShowCard.module.css'
import { ShowMenu } from './ShowMenu'
import { ShowProgress } from './ShowProgress'
import { StarRating } from './StarRating'

interface ShowCardProps {
  show: Show | SavedShow
  /** On a list of finished shows, progress and a Watched button would only repeat its title. */
  inLibrary?: boolean
}

export const ShowCard = memo(function ShowCard({ show, inLibrary = false }: ShowCardProps) {
  const entry = useLibraryEntry(show.id)
  const hasStarted = entry && Object.keys(entry.watched).length > 0
  const isPlain = inLibrary && entry && shelfOf(entry) === 'watched'
  const facts = [show.channel, formatYears(show.startYear, show.endYear, show.status)]

  return (
    <li className={styles.card}>
      <Link to={`/shows/${show.id}`} className={styles.link}>
        <Poster src={show.poster} name={show.name} />
        <h3>{show.name}</h3>
      </Link>
      {entry && <ShowMenu show={show} />}
      <p className={styles.facts}>{facts.filter(Boolean).join(', ')}</p>
      {hasStarted && !isPlain && <ShowProgress entry={entry} />}
      <StarRating showId={show.id} size="small" />
      {!isPlain && <ShowActions show={show} size="small" />}
    </li>
  )
})

interface ShowGridProps {
  shows: (Show | SavedShow)[]
  inLibrary?: boolean
}

export function ShowGrid({ shows, inLibrary }: ShowGridProps) {
  return (
    <ul className={styles.grid}>
      {shows.map((show) => (
        <ShowCard key={show.id} show={show} inLibrary={inLibrary} />
      ))}
    </ul>
  )
}
