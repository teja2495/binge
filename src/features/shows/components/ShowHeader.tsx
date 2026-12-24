import { ShowActions } from '@/features/library/components/ShowActions'
import { useLibraryEntry } from '@/features/library/model/store'
import { progressOf } from '@/features/library/model/entry'
import { formatMinutes, formatYears } from '@/shared/lib/format'
import type { Show } from '../types'
import { Hero } from './Hero'
import styles from './ShowHeader.module.css'

export function ShowHeader({ show }: { show: Show }) {
  const facts = [
    ['Aired', formatYears(show.startYear, show.endYear, show.status)],
    ['Channel', show.channel],
    ['Episode length', show.runtime && `${show.runtime} min`],
    ['Rating', show.rating && `${show.rating} / 10`],
    ['Genre', show.genres.join(', ')],
    ['Watched', useWatchedSoFar(show.id)],
  ].filter(([, value]) => value)

  return (
    <Hero show={show} title={show.name} short>
      {show.summary && <p className={styles.summary}>{show.summary}</p>}
      <dl className={styles.facts}>
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <ShowActions show={show} />
    </Hero>
  )
}

/** "13 of 19 episodes, 10h 27m", or null before the first one. */
function useWatchedSoFar(showId: number): string | null {
  const entry = useLibraryEntry(showId)
  const seen = Object.values(entry?.watched ?? {})
  if (!entry || seen.length === 0) return null
  const { watched, aired } = progressOf(entry)
  const minutes = seen.reduce((sum, episode) => sum + episode.minutes, 0)
  return `${watched} of ${aired ?? '?'} episodes, ${formatMinutes(minutes)}`
}
