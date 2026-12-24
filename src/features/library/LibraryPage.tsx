import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Message } from '@/shared/ui/Message'
import { ShowGrid } from './components/ShowCard'
import styles from './LibraryPage.module.css'
import { groupByShelf } from './model/entry'
import { useLibraryStore } from './model/store'
import type { Shelf } from './model/types'

const SHELVES: { id: Shelf; label: string; empty: string }[] = [
  {
    id: 'want',
    label: 'Want to watch',
    empty: 'Find a show and choose Want to watch to save it for later.',
  },
  {
    id: 'watching',
    label: 'Watching',
    empty: 'Shows move here when you mark their first episode.',
  },
  {
    id: 'watched',
    label: 'Watched',
    empty: 'Shows move here once every aired episode is marked.',
  },
]

export function LibraryPage() {
  const [params] = useSearchParams()
  const entries = useLibraryStore((state) => state.entries)

  const shelves = useMemo(() => groupByShelf(entries), [entries])
  const active = SHELVES.find((shelf) => shelf.id === params.get('shelf')) ?? SHELVES[0]!
  const shows = shelves[active.id].map((entry) => entry.show)

  return (
    <>
      <title>Library | Binge</title>
      <h1>Library</h1>
      <nav className={styles.tabs} aria-label="Shelves">
        {SHELVES.map(({ id, label }) => (
          <Link
            key={id}
            to={`?shelf=${id}`}
            replace
            preventScrollReset
            aria-current={id === active.id ? 'page' : undefined}
          >
            {label} <span>{shelves[id].length}</span>
          </Link>
        ))}
      </nav>
      {shows.length > 0 ? (
        <ShowGrid shows={shows} />
      ) : (
        <Message title={`Nothing in ${active.label} yet`}>
          <p>
            {active.empty} <Link to="/search">Search for a show</Link>
          </p>
        </Message>
      )}
    </>
  )
}
