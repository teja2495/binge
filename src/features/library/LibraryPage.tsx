import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Message } from '@/shared/ui/Message'
import { ShowGrid } from './components/ShowCard'
import styles from './LibraryPage.module.css'
import { groupByShelf } from './model/entry'
import { useLibraryStore } from './model/store'
import type { Shelf } from './model/types'

const LISTS: { id: Shelf; label: string; empty: string }[] = [
  {
    id: 'watching',
    label: 'Continue Watching',
    empty: "Shows you've started but not finished appear here.",
  },
  {
    id: 'want',
    label: 'Watchlist',
    empty: 'Find a show and choose Watchlist to save it for later.',
  },
  {
    id: 'watched',
    label: 'Finished Watching',
    empty: 'Shows move here once every aired episode is marked.',
  },
  {
    id: 'stopped',
    label: 'Stopped Watching',
    empty: 'Choose Stop watching on a show you gave up on, and it moves here.',
  },
]

export function LibraryPage() {
  const [params] = useSearchParams()
  const entries = useLibraryStore((state) => state.entries)

  const shelves = useMemo(() => groupByShelf(entries), [entries])
  const active = LISTS.find((list) => list.id === params.get('list')) ?? LISTS[0]!
  const shows = shelves[active.id].map((entry) => entry.show)

  return (
    <>
      <title>Library | Binge</title>
      <h1>Library</h1>
      <nav className={styles.tabs} aria-label="Lists">
        {LISTS.map(({ id, label }) => (
          <Link
            key={id}
            to={`?list=${id}`}
            replace
            preventScrollReset
            aria-current={id === active.id ? 'page' : undefined}
          >
            {label} <span>{shelves[id].length}</span>
          </Link>
        ))}
      </nav>
      {shows.length > 0 ? (
        <ShowGrid shows={shows} inLibrary />
      ) : (
        <Message title={`Nothing in ${active.label} yet`}>
          <p>
            {active.empty} <Link to="/search">Search for a show</Link>
            {active.id === 'watched' && (
              <>
                {' or '}
                <Link to="/add-watched">list everything you've watched</Link>
              </>
            )}
          </p>
        </Message>
      )}
    </>
  )
}
