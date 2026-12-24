import { ShowActions } from '@/features/library/components/ShowActions'
import { StarRating } from '@/features/library/components/StarRating'
import { useLibraryEntry } from '@/features/library/model/store'
import { minutesOf, progressOf, timesSeen } from '@/features/library/model/entry'
import { formatMinutes, formatYears } from '@/shared/lib/format'
import type { Show } from '../types'
import { Hero } from './Hero'
import styles from './ShowHeader.module.css'

export function ShowHeader({ show }: { show: Show }) {
  const facts = [
    ['Aired', formatYears(show.startYear, show.endYear, show.status)],
    ['Channel', show.channel],
    ['Episode length', show.runtime && `${show.runtime} min`],
    ['TVmaze rating', show.rating && `${show.rating} / 10`],
    ['Genre', show.genres.join(', ')],
    ['Watched', useWatchedSoFar(show.id)],
  ].filter(([, value]) => value)

  return (
    <Hero show={show} title={show.name} size="short">
      {show.summary && <p className={styles.summary}>{show.summary}</p>}
      <dl className={styles.facts}>
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <StarRating showId={show.id} />
      <ShowActions show={show} />
    </Hero>
  )
}

/** "13 of 19 episodes, 10h 27m", or null before the first one. */
function useWatchedSoFar(showId: number): string | null {
  const entry = useLibraryEntry(showId)
  const times = entry ? timesSeen(entry) : 0
  if (!entry || times === 0) return null
  const { watched, aired } = progressOf(entry)
  return `${watched} of ${aired ?? '?'} episodes, ${times > 1 ? `seen ${times} times, ` : ''}${formatMinutes(minutesOf(entry))}`
}
