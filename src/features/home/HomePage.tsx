import { useMemo } from 'react'
import { groupByShelf } from '@/features/library/model/entry'
import { useLibraryStore } from '@/features/library/model/store'
import type { Shelf } from '@/features/library/model/types'
import { ButtonLink } from '@/shared/ui/Button'
import { LoadError } from '@/shared/ui/Message'
import { PosterRow } from '@/shared/ui/PosterRow'
import { UpNext } from './UpNext'
import { useToday } from './useToday'
import { Welcome } from './Welcome'

const ROW_LENGTH = 20

const SHELF_ROWS: { shelf: Shelf; title: string }[] = [
  { shelf: 'want', title: 'Want to watch' },
  { shelf: 'watched', title: 'Watched' },
]

export function HomePage() {
  const entries = useLibraryStore((state) => state.entries)
  const shelves = useMemo(() => groupByShelf(entries), [entries])
  // With nothing in progress, suggest starting something that was saved for later.
  const upNext = shelves.watching.length > 0 ? shelves.watching : shelves.want

  return (
    <>
      <title>Binge</title>
      {upNext.length > 0 ? <UpNext entries={upNext} /> : <Welcome />}
      <Today />
      {SHELF_ROWS.map(
        ({ shelf, title }) =>
          shelves[shelf].length > 0 && (
            <PosterRow
              key={shelf}
              title={title}
              shows={shelves[shelf].slice(0, ROW_LENGTH).map((entry) => entry.show)}
              action={
                <ButtonLink variant="quiet" size="small" to={`/library?shelf=${shelf}`}>
                  See all {shelves[shelf].length}
                </ButtonLink>
              }
            />
          ),
      )}
    </>
  )
}

function Today() {
  const today = useToday()
  if (today.isError) {
    return <LoadError what="today's shows" onRetry={() => void today.refetch()} />
  }
  if (today.data?.length === 0) return null
  return <PosterRow title="New episodes today" shows={today.data?.slice(0, ROW_LENGTH)} />
}
