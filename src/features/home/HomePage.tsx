import { useId, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ShowGrid } from '@/features/library/components/ShowCard'
import { groupByShelf, shelfOf } from '@/features/library/model/entry'
import { useLibraryStore } from '@/features/library/model/store'
import type { LibraryEntry, Shelf } from '@/features/library/model/types'
import { Onboarding } from '@/features/lists/Onboarding'
import { simplify } from '@/features/lists/titles'
import { WatchTime } from '@/features/profile/components/WatchTime'
import { useProfileStore } from '@/features/profile/profileStore'
import { computeStats } from '@/features/profile/stats'
import { SearchField } from '@/features/search/SearchField'
import { SearchLink } from '@/features/search/SearchLink'
import { plural } from '@/shared/lib/format'
import { ButtonLink } from '@/shared/ui/Button'
import { LoadError, Message } from '@/shared/ui/Message'
import { PosterRow } from '@/shared/ui/PosterRow'
import styles from './HomePage.module.css'
import { UpNext } from './UpNext'
import { useNewEpisodes } from './useNewEpisodes'

const ROW_LENGTH = 20
/** Longer lists get a search field of their own. */
const SEARCH_ABOVE = 10

const TITLES: Record<Shelf, string> = {
  watching: 'In Progress',
  want: 'Watchlist',
  watched: 'Finished Watching',
  stopped: 'Stopped Watching',
}

const isShelf = (value: string | null): value is Shelf => value !== null && Object.hasOwn(TITLES, value)

export function HomePage() {
  const entries = useLibraryStore((state) => state.entries)
  const { isOnboarded, onboardingStep } = useProfileStore()
  // A library without the flag belongs to someone who was here before onboarding existed.
  const isOnboarding = !isOnboarded && (onboardingStep > 0 || Object.keys(entries).length === 0)
  return isOnboarding ? <Onboarding /> : <Home />
}

/** The library: an overview of what to watch, or one full list. */
function Home() {
  const [params] = useSearchParams()
  const list = params.get('list')
  const entries = useLibraryStore((state) => state.entries)
  const shelves = useMemo(() => groupByShelf(entries), [entries])

  if (isShelf(list)) return <FullList key={list} shelf={list} entries={shelves[list]} />
  return (
    <>
      <title>Binge</title>
      <Overview shelves={shelves} />
    </>
  )
}

const EMPTY: Record<Shelf, string> = {
  watching: "Shows you've started but not finished appear here.",
  want: 'Find a show and choose Save to Watchlist to keep it for later.',
  watched: 'Shows move here once every aired episode is marked.',
  stopped: 'Choose Stop watching on a show you gave up on, and it moves here.',
}

function FullList({ shelf, entries }: { shelf: Shelf; entries: LibraryEntry[] }) {
  const searchId = useId()
  const [text, setText] = useState('')
  const canSearch = entries.length > SEARCH_ABOVE
  const query = canSearch ? simplify(text) : ''
  const found = query
    ? entries.filter((entry) => simplify(entry.show.name).includes(query))
    : entries

  return (
    <section>
      <title>{`${TITLES[shelf]} | Binge`}</title>
      <header className={styles.listHeader}>
        <ButtonLink size="small" to="/">
          <span aria-hidden="true">←</span> Home
        </ButtonLink>
        <h1>{TITLES[shelf]}</h1>
        {entries.length > 0 && (
          <p role="status">
            {query && `${found.length} of `}
            {plural(entries.length, 'show')}
          </p>
        )}
        {canSearch && (
          <div className={styles.listSearch}>
            <SearchField
              id={searchId}
              name="list-search"
              aria-label={`Search ${TITLES[shelf]}`}
              placeholder="Search this list"
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
          </div>
        )}
      </header>
      {found.length > 0 ? (
        shelf === 'watched' ? (
          <FinishedShows entries={found} />
        ) : (
          <ShowGrid shows={found.map((entry) => entry.show)} shelf={shelf} />
        )
      ) : query ? (
        <p>No shows in this list match "{text.trim()}"</p>
      ) : (
        <Message title="Nothing here yet">
          <p>
            {EMPTY[shelf]}{' '}
            {shelf === 'watched' ? (
              <Link to="/add-watched">List the shows you've watched</Link>
            ) : (
              <SearchLink>Search for a show</SearchLink>
            )}
          </p>
        </Message>
      )}
    </section>
  )
}

/** Shows that may still return come first, then those that are over. */
function FinishedShows({ entries }: { entries: LibraryEntry[] }) {
  const shows = entries.map((entry) => entry.show)
  const sections = [
    { title: 'Currently Running', shows: shows.filter((show) => show.status !== 'Ended') },
    { title: 'Ended', shows: shows.filter((show) => show.status === 'Ended') },
  ]
  return sections.map(
    ({ title, shows }) =>
      shows.length > 0 && (
        <section key={title} className={styles.group}>
          <h2>{title}</h2>
          <ShowGrid shows={shows} shelf="watched" />
        </section>
      ),
  )
}

function Overview({ shelves }: { shelves: Record<Shelf, LibraryEntry[]> }) {
  const entries = useLibraryStore((state) => state.entries)
  const stats = useMemo(() => computeStats(entries), [entries])
  const notStarted = shelves.want.filter((entry) => shelfOf(entry) === 'want')

  return (
    <>
      {shelves.watching.length > 0 ? (
        <UpNext entries={shelves.watching} isWatching />
      ) : (
        <>
          {/* With nothing in progress, suggest starting something that was saved for later. */}
          {notStarted.length > 0 && <UpNext entries={notStarted} />}
          <ListRow
            shelf="watching"
            entries={shelves.watching}
            empty={
              <>
                {EMPTY.watching} <SearchLink>Search for a show</SearchLink>
              </>
            }
          />
        </>
      )}
      <ListRow
        shelf="want"
        entries={shelves.want}
        empty={
          <>
            Save shows you want to watch later. <SearchLink>Search for a show</SearchLink>
          </>
        }
      />
      <NewEpisodes shelves={shelves} />
      <div className={styles.collapsed}>
        <CollapsedList shelf="watched" count={shelves.watched.length} />
        <CollapsedList shelf="stopped" count={shelves.stopped.length} />
      </div>
      {stats.episodes > 0 && <WatchTime stats={stats} />}
    </>
  )
}

interface ListRowProps {
  shelf: Shelf
  entries: LibraryEntry[]
  empty?: React.ReactNode
}

function ListRow({ shelf, entries, empty }: ListRowProps) {
  return (
    <PosterRow
      title={TITLES[shelf]}
      shows={entries.slice(0, ROW_LENGTH).map((entry) => entry.show)}
      empty={empty}
      action={
        entries.length > 0 && (
          <ButtonLink variant="quiet" size="small" to={`/?list=${shelf}`}>
            See all {entries.length}
          </ButtonLink>
        )
      }
    />
  )
}

/** A list as one line that opens the full list. Left out while it's empty. */
function CollapsedList({ shelf, count }: { shelf: Shelf; count: number }) {
  if (count === 0) return null
  return (
    <Link to={`/?list=${shelf}`}>
      <h2>{TITLES[shelf]}</h2>
      <span>{plural(count, 'show')}</span>
    </Link>
  )
}

function NewEpisodes({ shelves }: { shelves: Record<Shelf, LibraryEntry[]> }) {
  const { shows, isError, refetch } = useNewEpisodes(shelves)
  if (isError) return <LoadError what="today's episodes" onRetry={() => void refetch()} />
  if (shows?.length === 0) return null
  return <PosterRow title="New episodes today" shows={shows} />
}
