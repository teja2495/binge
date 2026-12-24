import { useMemo } from 'react'
import { Link } from 'react-router'
import { AddWatchedPage } from '@/features/add-watched/AddWatchedPage'
import { groupByShelf } from '@/features/library/model/entry'
import { useLibraryStore } from '@/features/library/model/store'
import type { LibraryEntry, Shelf } from '@/features/library/model/types'
import { WatchTime } from '@/features/profile/components/WatchTime'
import { useProfileStore } from '@/features/profile/profileStore'
import { computeStats } from '@/features/profile/stats'
import { ButtonLink } from '@/shared/ui/Button'
import { LoadError } from '@/shared/ui/Message'
import { PosterRow } from '@/shared/ui/PosterRow'
import { UpNext } from './UpNext'
import { useNewEpisodes } from './useNewEpisodes'
import { Welcome } from './Welcome'

const ROW_LENGTH = 20

export function HomePage() {
  const entries = useLibraryStore((state) => state.entries)
  const isOnboarded = useProfileStore((state) => state.isOnboarded)
  // A library without the flag belongs to someone who was here before onboarding existed.
  const isFirstVisit = !isOnboarded && Object.keys(entries).length === 0
  return isFirstVisit ? <AddWatchedPage /> : <Home />
}

function Home() {
  const entries = useLibraryStore((state) => state.entries)
  const shelves = useMemo(() => groupByShelf(entries), [entries])
  const stats = useMemo(() => computeStats(entries), [entries])

  return (
    <>
      <title>Binge</title>
      {shelves.watching.length > 0 ? (
        <UpNext entries={shelves.watching} isWatching />
      ) : shelves.want.length > 0 ? (
        // With nothing in progress, suggest starting something that was saved for later.
        <UpNext entries={shelves.want} />
      ) : (
        <Welcome />
      )}
      <ListRow
        title="Watchlist"
        shelf="want"
        entries={shelves.want}
        empty={
          <>
            Save shows you want to watch later. <Link to="/search">Search for a show</Link>
          </>
        }
      />
      <NewEpisodes shelves={shelves} />
      <ListRow
        title="Finished Watching"
        shelf="watched"
        entries={shelves.watched}
        empty={<Link to="/add-watched">List the shows you've watched</Link>}
      />
      {shelves.stopped.length > 0 && (
        <ListRow title="Stopped Watching" shelf="stopped" entries={shelves.stopped} />
      )}
      {stats.episodes > 0 && <WatchTime stats={stats} />}
    </>
  )
}

interface ListRowProps {
  title: string
  shelf: Shelf
  entries: LibraryEntry[]
  empty?: React.ReactNode
}

function ListRow({ title, shelf, entries, empty }: ListRowProps) {
  return (
    <PosterRow
      title={title}
      shows={entries.slice(0, ROW_LENGTH).map((entry) => entry.show)}
      empty={empty}
      action={
        entries.length > 0 && (
          <span>
            {shelf === 'watched' && (
              <ButtonLink variant="quiet" size="small" to="/add-watched">
                Add more
              </ButtonLink>
            )}
            <ButtonLink variant="quiet" size="small" to={`/library?list=${shelf}`}>
              See all {entries.length}
            </ButtonLink>
          </span>
        )
      }
    />
  )
}

function NewEpisodes({ shelves }: { shelves: Record<Shelf, LibraryEntry[]> }) {
  const { shows, isError, refetch } = useNewEpisodes(shelves)
  if (isError) return <LoadError what="today's episodes" onRetry={() => void refetch()} />
  if (shows?.length === 0) return null
  return <PosterRow title="New episodes today" shows={shows} />
}
