import { useState } from 'react'
import { ShowActions } from '@/features/library/components/ShowActions'
import { StarRating } from '@/features/library/components/StarRating'
import { useLibraryEntry } from '@/features/library/model/store'
import { minutesOf, progressOf, shelfOf, timesSeen } from '@/features/library/model/entry'
import { cx } from '@/shared/lib/cx'
import { formatMinutes, formatYears } from '@/shared/lib/format'
import { ButtonLink } from '@/shared/ui/Button'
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
    <Hero
      show={show}
      title={show.name}
      size="short"
      top={
        <ButtonLink size="small" to="/">
          <span aria-hidden="true">←</span> Home
        </ButtonLink>
      }
    >
      {show.summary && <Summary text={show.summary} />}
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

/** Longer than this always fills more than the four lines shown at first. */
const LONG_SUMMARY = 400

function Summary({ text }: { text: string }) {
  const [isOpen, setOpen] = useState(false)
  const isLong = text.length > LONG_SUMMARY

  return (
    <div className={styles.summary}>
      <p className={cx(isLong && !isOpen && styles.clamped)}>{text}</p>
      {isLong && (
        <button
          type="button"
          className={styles.more}
          aria-expanded={isOpen}
          onClick={() => setOpen(!isOpen)}
        >
          {isOpen ? 'Show less' : 'Read more'}
        </button>
      )}
    </div>
  )
}

/** "13 of 19 episodes, 10h 27m", or null before the first one. */
function useWatchedSoFar(showId: number): string | null {
  const entry = useLibraryEntry(showId)
  if (!entry || Object.keys(entry.watched).length === 0) return null
  const { watched, aired } = progressOf(entry)
  const times = timesSeen(entry)
  // A finished show has its count on the Watched button.
  const seen = times > 1 && shelfOf(entry) !== 'watched' ? `seen ${times} times, ` : ''
  return `${watched} of ${aired ?? '?'} episodes, ${seen}${formatMinutes(minutesOf(entry))}`
}
