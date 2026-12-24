import { WatchCounter } from '@/features/library/components/WatchCounter'
import { usualTimes } from '@/features/library/model/entry'
import type { WatchedEpisode } from '@/features/library/model/types'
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
  watched: Record<string, WatchedEpisode>
  isOpen: boolean
  onToggleOpen: () => void
  onToggleAll: (episodes: Episode[], isWatched: boolean) => void
  /** Adds a viewing of these episodes, or takes one away. */
  onChangeTimes: (episodes: Episode[], by: 1 | -1) => void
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
  onChangeTimes,
  onToggleEpisode,
}: SeasonSectionProps) {
  const aired = episodes.filter((episode) => hasAired(episode))
  const seen = aired.filter((episode) => episode.id in watched).length
  const isComplete = aired.length > 0 && seen === aired.length
  // A season still airing keeps its count, even when it's all caught up.
  const isFinished = isComplete && aired.length === episodes.length
  const times = isComplete ? usualTimes(aired.map((episode) => watched[episode.id]!)) : 0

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
        {/* Progress shows only while open. A season yet to air always says so. */}
        {!isFinished && (isOpen || aired.length === 0) && (
          <span className={styles.count}>
            {aired.length > 0
              ? `${seen} of ${aired.length} watched`
              : `${plural(episodes.length, 'episode')}, not aired yet`}
          </span>
        )}
        {aired.length > 0 && (
          <div className={styles.actions}>
            {isComplete ? (
              <WatchCounter
                label={label}
                times={times}
                size="small"
                onChange={(by) => onChangeTimes(aired, by)}
                onClear={() => onToggleAll(aired, false)}
              />
            ) : (
              <Button size="small" onClick={() => onToggleAll(aired, true)}>
                Mark {label} as watched
              </Button>
            )}
          </div>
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
