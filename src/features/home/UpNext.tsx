import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'
import { NewEpisodeBadge } from '@/features/library/components/NewEpisodeBadge'
import { ShowProgress } from '@/features/library/components/ShowProgress'
import type { LibraryEntry } from '@/features/library/model/types'
import { useShowActions } from '@/features/library/useShowActions'
import { Hero } from '@/features/shows/components/Hero'
import { nextUnwatched } from '@/features/shows/episodes'
import { showQueries } from '@/features/shows/queries'
import type { Episode } from '@/features/shows/types'
import { Button, ButtonLink } from '@/shared/ui/Button'
import { Poster } from '@/shared/ui/Poster'
import styles from './UpNext.module.css'

const MAX_SHOWS = 8

interface UpNextProps {
  entries: LibraryEntry[]
  /** Lists the entries as In Progress. Off for the Watchlist, which has its own row. */
  isWatching?: boolean
}

/** One show leads the page. The In Progress rail below it links to every show. */
export function UpNext({ entries, isWatching = false }: UpNextProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const listed = entries.slice(0, MAX_SHOWS)
  const selected = listed.find((entry) => entry.show.id === selectedId) ?? listed[0]!
  const { show } = selected

  const { data: episodes, isError } = useQuery(showQueries.episodes(show.id))
  const { setEpisodeWatched } = useShowActions(show)
  const next = episodes && nextUnwatched(episodes, selected.watched)

  return (
    <Hero show={show} title={show.name} size="compact">
      <p className={styles.episode}>
        {next ? (
          <>
            <strong>{next.name}</strong>
            <span>{describe(next)}</span>
          </>
        ) : isError ? (
          "Couldn't load the next episode"
        ) : episodes ? (
          "You're up to date with every aired episode"
        ) : (
          'Finding your place…'
        )}
      </p>
      <div className={styles.actions}>
        <Button
          variant="primary"
          disabled={!next}
          onClick={() => {
            // Stay on this show even if marking it changes the order.
            setSelectedId(show.id)
            if (next) setEpisodeWatched(next, true, episodes)
          }}
        >
          Mark as watched
        </Button>
        <ButtonLink to={`/shows/${show.id}`}>All episodes</ButtonLink>
      </div>
      {isWatching && (
        <section className={styles.watching} aria-label="In Progress">
          <header>
            <h2>In Progress</h2>
            <ButtonLink variant="quiet" size="small" to="/?list=watching">
              See all {entries.length}
            </ButtonLink>
          </header>
          <ul className={styles.rail}>
            {listed.map((entry) => (
              <RailItem key={entry.show.id} entry={entry} />
            ))}
          </ul>
        </section>
      )}
    </Hero>
  )
}

const twoDigits = (value: number | null) => String(value ?? 0).padStart(2, '0')

const placeOf = ({ season, number }: Episode) =>
  `Next: S${twoDigits(season)} E${twoDigits(number)}`

const describe = (episode: Episode) =>
  placeOf(episode) + (episode.runtime ? `, ${episode.runtime} min` : '')

function RailItem({ entry }: { entry: LibraryEntry }) {
  const { show } = entry
  const { data: episodes } = useQuery(showQueries.episodes(show.id))
  const next = episodes && nextUnwatched(episodes, entry.watched)

  return (
    <li>
      <Link to={`/shows/${show.id}`}>
        <span className={styles.poster}>
          {show.poster && <Poster src={show.poster} name="" />}
          <NewEpisodeBadge entry={entry} />
          <ShowProgress entry={entry} />
        </span>
        <span className={styles.name}>{show.name}</span>
        <span className={styles.place}>
          {next ? placeOf(next) : episodes ? 'Up to date' : '\u00a0'}
        </span>
      </Link>
    </li>
  )
}
