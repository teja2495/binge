import { memo, useState } from 'react'
import { formatDate } from '@/shared/lib/format'
import type { Episode } from '../types'
import styles from './EpisodeCard.module.css'

interface EpisodeCardProps {
  episode: Episode
  isWatched: boolean
  hasAired: boolean
  onToggle: (episode: Episode, isWatched: boolean) => void
}

/** The whole picture is the checkbox. */
export const EpisodeCard = memo(function EpisodeCard({
  episode,
  isWatched,
  hasAired,
  onToggle,
}: EpisodeCardProps) {
  // Summaries can spoil an episode, so they stay hidden until asked for.
  const [showSummary, setShowSummary] = useState(false)
  const title = episode.number === null ? episode.name : `${episode.number}. ${episode.name}`
  const date = formatDate(episode.airdate)

  return (
    <li className={styles.card}>
      <label className={styles.picture}>
        <input
          type="checkbox"
          aria-label={`Watched ${title}`}
          checked={isWatched}
          // A marked episode stays clickable even if its air date later moves.
          disabled={!hasAired && !isWatched}
          onChange={(event) => onToggle(episode, event.target.checked)}
        />
        {episode.still && (
          <img src={episode.still} alt="" width={250} height={140} loading="lazy" decoding="async" />
        )}
        <span className={styles.tick}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m3 8.5 3.4 3.4L13 4.5" fill="none" stroke="currentColor" strokeWidth="2.4" />
          </svg>
        </span>
      </label>
      <h3>
        {episode.summary ? (
          <button
            type="button"
            aria-expanded={showSummary}
            title={showSummary ? 'Hide summary' : 'Show summary'}
            onClick={() => setShowSummary((current) => !current)}
          >
            {title}
          </button>
        ) : (
          title
        )}
      </h3>
      <p className={styles.facts}>
        <span>{hasAired || !episode.airdate ? date : `Airs ${date}`}</span>
        {episode.runtime && <span>{episode.runtime} min</span>}
      </p>
      {showSummary && <p className={styles.summary}>{episode.summary}</p>}
    </li>
  )
})
