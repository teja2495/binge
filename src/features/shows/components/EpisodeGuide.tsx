import { useCallback, useMemo, useState } from 'react'
import { useLibraryEntry } from '@/features/library/model/store'
import { useShowActions } from '@/features/library/useShowActions'
import { Message } from '@/shared/ui/Message'
import { groupEpisodes, nextUnwatched } from '../episodes'
import type { Episode, Show } from '../types'
import styles from './EpisodeGuide.module.css'
import { SeasonSection } from './SeasonSection'

const NOTHING_WATCHED = {}
const SPECIALS = 'specials'

/** Up to this many episodes, every season starts open. */
const OPEN_ALL_LIMIT = 80

export function EpisodeGuide({ show, episodes }: { show: Show; episodes: Episode[] }) {
  const watched = useLibraryEntry(show.id)?.watched ?? NOTHING_WATCHED
  const actions = useShowActions(show)
  const { seasons, specials } = useMemo(() => groupEpisodes(episodes), [episodes])

  // Long shows open only where the person left off. Closed seasons render no
  // episodes, which keeps shows with thousands of them fast.
  const [open, setOpen] = useState<ReadonlySet<number | string>>(
    () =>
      new Set(
        episodes.length <= OPEN_ALL_LIMIT
          ? [...seasons.map((season) => season.number), SPECIALS]
          : [nextUnwatched(episodes, watched)?.season ?? seasons[0]?.number ?? SPECIALS],
      ),
  )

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
          onToggleEpisode={toggleEpisode}
        />
      ))}
    </div>
  )
}
