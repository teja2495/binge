import { useQuery } from '@tanstack/react-query'
import { useRef, useState, type KeyboardEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { showQueries } from '@/features/shows/queries'
import { formatYears } from '@/shared/lib/format'
import { useDebouncedValue } from '@/shared/lib/useDebouncedValue'
import { Poster } from '@/shared/ui/Poster'
import styles from './QuickSearch.module.css'
import { ResultActions } from './ResultActions'
import { SearchField } from './SearchField'

const MAX_RESULTS = 6
const MIN_LETTERS = 2
/** Long enough that a search starts after a word is typed, not during it. */
const PAUSE_MS = 500

/** The search bar in the header. Results open below it once typing pauses. */
export function QuickSearch() {
  const navigate = useNavigate()
  const box = useRef<HTMLFormElement>(null)
  const [text, setText] = useState('')
  const [isOpen, setOpen] = useState(false)
  const typed = text.trim()
  const query = useDebouncedValue(typed, PAUSE_MS)
  const canSearch = query.length >= MIN_LETTERS
  const { data, isError } = useQuery({ ...showQueries.search(query), enabled: canSearch })
  const allResults = `/search?q=${encodeURIComponent(typed)}`

  function reset() {
    setText('')
    setOpen(false)
  }

  /** Arrow keys walk from the field through the results. */
  function onKeyDown(event: KeyboardEvent) {
    const stops = [...box.current!.querySelectorAll<HTMLElement>('input, a')]
    if (event.key === 'Escape' && isOpen) {
      event.preventDefault()
      stops[0]?.focus()
      setOpen(false)
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      stops[stops.indexOf(document.activeElement as HTMLElement) + step]?.focus()
    }
  }

  return (
    <form
      ref={box}
      role="search"
      className={styles.search}
      onKeyDown={onKeyDown}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onSubmit={(event) => {
        event.preventDefault()
        void navigate(typed ? allResults : '/search')
        reset()
      }}
    >
      <SearchField
        isSmall
        value={text}
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          setText(event.target.value)
          setOpen(true)
        }}
      />
      {isOpen && typed && canSearch && (
        // Keeps focus in the field while clicking, or Safari closes this before the click lands.
        <div className={styles.popup} onMouseDown={(event) => event.preventDefault()}>
          {data && data.length > 0 ? (
            <>
              <ul aria-label="Matching shows">
                {data.slice(0, MAX_RESULTS).map((show) => (
                  <li key={show.id} className={styles.item}>
                    <Link to={`/shows/${show.id}`} className={styles.result} onClick={reset}>
                      <span className={styles.poster}>
                        {show.poster && <Poster src={show.poster} name="" />}
                      </span>
                      <span className={styles.text}>
                        <strong>{show.name}</strong>
                        <span>
                          {[show.channel, formatYears(show.startYear, show.endYear, show.status)]
                            .filter(Boolean)
                            .join(', ')}
                        </span>
                      </span>
                    </Link>
                    <ResultActions show={show} />
                  </li>
                ))}
              </ul>
              <Link to={allResults} className={styles.all} onClick={reset}>
                See all results
              </Link>
            </>
          ) : (
            <p role="status">
              {isError
                ? "Couldn't load results. Check your connection and try again."
                : data
                  ? `No shows match "${query}"`
                  : 'Searching…'}
            </p>
          )}
        </div>
      )}
    </form>
  )
}
