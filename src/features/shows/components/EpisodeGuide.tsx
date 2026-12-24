import { useCallback, useMemo, useState } from 'react'
import { useLibraryEntry, useLibraryStore } from '@/features/library/model/store'
import { useShowActions } from '@/features/library/useShowActions'
import { Button } from '@/shared/ui/Button'
import { Message } from '@/shared/ui/Message'
import { groupEpisodes } from '../episodes'
import type { Episode, Show } from '../types'
import styles from './EpisodeGuide.module.css'
import { SeasonSection } from './SeasonSection'

const NOTHING_WATCHED = {}
const SPECIALS = 'specials'

export function EpisodeGuide({ show, episodes }: { show: Show; episodes: Episode[] }) {
  const entry = useLibraryEntry(show.id)
  const watched = entry?.watched ?? NOTHING_WATCHED
  const setEarlier = useLibraryStore((state) => state.setEarlier)
  const changeTimesSeen = useLibraryStore((state) => state.changeTimesSeen)
  const actions = useShowActions(show)
  const { seasons, specials } = useMemo(() => groupEpisodes(episodes), [episodes])

  // Every season starts closed. Closed seasons render no episodes, which keeps shows
  // with thousands of them fast.
  const [open, setOpen] = useState<ReadonlySet<number | string>>(new Set())

  const toggleOpen = (key: number | string) =>
    setOpen((current) => {
      const next = new Set(current)
      if (!next.delete(key)) next.add(key)
      return next
    })

  // Depends only on the show, so ticking one episode re-renders one card.
  const toggleEpisode = useCallback(
    (episode: Episode, isWatched: boolean) =>
      actions.setEpisodeWatched(episode, isWatched, episodes),
    [show, episodes],
  )

  if (episodes.length === 0) {
    return (
      <Message title="No episodes listed yet">
        <p>TVmaze hasn't published an episode list for {show.name}.</p>
      </Message>
    )
  }

  const sections = [
    ...seasons.map((season) => ({
      key: season.number as number | string,
      title: `Season ${season.number}`,
      label: `season ${season.number}`,
      episodes: season.episodes,
    })),
    ...(specials.length > 0
      ? [
          {
            key: SPECIALS as number | string,
            title: 'Specials',
            label: 'specials',
            episodes: specials,
          },
        ]
      : []),
  ]

  return (
    <div className={styles.guide}>
      {entry?.earlier && (
        <p className={styles.remembered}>
          {entry.earlier === 'mark'
            ? 'Marking an episode also marks all previous ones.'
            : 'Marking an episode leaves previous ones as they are.'}
          <Button variant="quiet" size="small" onClick={() => setEarlier(show.id, null)}>
            Ask me again
          </Button>
        </p>
      )}
      {sections.map(({ key, title, label, episodes: list }) => (
        <SeasonSection
          key={key}
          title={title}
          label={label}
          episodes={list}
          watched={watched}
          isOpen={open.has(key)}
          onToggleOpen={() => toggleOpen(key)}
          onToggleAll={(affected, isWatched) =>
            actions.setGroupWatched(label, affected, isWatched, episodes)
          }
          onChangeTimes={(affected, by) =>
            changeTimesSeen(
              show.id,
              by,
              affected.map((episode) => episode.id),
            )
          }
          onToggleEpisode={toggleEpisode}
        />
      ))}
    </div>
  )
}
