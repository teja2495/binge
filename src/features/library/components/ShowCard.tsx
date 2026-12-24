import { memo } from 'react'
import { Link } from 'react-router'
import type { Show } from '@/features/shows/types'
import { formatYears } from '@/shared/lib/format'
import { Poster } from '@/shared/ui/Poster'
import { useLibraryEntry } from '../model/store'
import type { SavedShow } from '../model/types'
import { ShowActions } from './ShowActions'
import styles from './ShowCard.module.css'
import { ShowProgress } from './ShowProgress'

export const ShowCard = memo(function ShowCard({ show }: { show: Show | SavedShow }) {
  const entry = useLibraryEntry(show.id)
  const hasStarted = entry && Object.keys(entry.watched).length > 0
  const facts = [show.channel, formatYears(show.startYear, show.endYear, show.status)]

  return (
    <li className={styles.card}>
      <Link to={`/shows/${show.id}`} className={styles.link}>
        <Poster src={show.poster} name={show.name} />
        <h3>{show.name}</h3>
      </Link>
      <p className={styles.facts}>{facts.filter(Boolean).join(', ')}</p>
      {hasStarted && <ShowProgress entry={entry} />}
      <ShowActions show={show} size="small" />
    </li>
  )
})

export function ShowGrid({ shows }: { shows: (Show | SavedShow)[] }) {
  return (
    <ul className={styles.grid}>
      {shows.map((show) => (
        <ShowCard key={show.id} show={show} />
      ))}
    </ul>
  )
}
