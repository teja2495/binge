import { plural } from '@/shared/lib/format'
import { Button } from '@/shared/ui/Button'
import { hasAired } from '../episodes'
import type { Episode } from '../types'
import { EpisodeCard } from './EpisodeCard'
import styles from './SeasonSection.module.css'

interface SeasonSectionProps {
  title: string
  /** The title as it reads mid-sentence. */
  label: string
  episodes: Episode[]
  watched: Record<string, unknown>
  isOpen: boolean
  onToggleOpen: () => void
  onToggleAll: (episodes: Episode[], isWatched: boolean) => void
  onToggleEpisode: (episode: Episode, isWatched: boolean) => void
}

export function SeasonSection({
  title,
  label,
  episodes,
  watched,
  isOpen,
  onToggleOpen,
  onToggleAll,
  onToggleEpisode,
}: SeasonSectionProps) {
  const aired = episodes.filter((episode) => hasAired(episode))
  const seen = aired.filter((episode) => episode.id in watched).length
  const isComplete = aired.length > 0 && seen === aired.length
  // A season still airing keeps its count, even when it's all caught up.
  const isFinished = isComplete && aired.length === episodes.length

  return (
    <section className={styles.season}>
      <header className={styles.header}>
        {isFinished && (
          <svg className={styles.check} viewBox="0 0 24 24" role="img" aria-label="Watched">
            <circle cx="12" cy="12" r="12" />
            <path d="m7 12.5 3.5 3.5L17 9" />
          </svg>
        )}
        <h2>
          <button type="button" aria-expanded={isOpen} onClick={onToggleOpen}>
            {title}
            <svg className={styles.chevron} viewBox="0 0 16 16" aria-hidden="true">
              <path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
        </h2>
        {!isFinished && (
          <span className={styles.count}>
            {aired.length > 0
              ? `${seen} of ${aired.length} watched`
              : `${plural(episodes.length, 'episode')}, not aired yet`}
          </span>
        )}
        {aired.length > 0 && (
          <Button
            size="small"
            aria-label={isComplete ? `Mark as Not Watched: ${label}` : undefined}
            onClick={() => onToggleAll(aired, !isComplete)}
          >
            {isComplete ? 'Mark as Not Watched' : `Mark ${label} as watched`}
          </Button>
        )}
      </header>
      {isOpen && (
        <ol className={styles.episodes}>
          {episodes.map((episode) => (
            <EpisodeCard
              key={episode.id}
              episode={episode}
              isWatched={episode.id in watched}
              hasAired={hasAired(episode)}
              onToggle={onToggleEpisode}
            />
          ))}
        </ol>
      )}
    </section>
  )
}
