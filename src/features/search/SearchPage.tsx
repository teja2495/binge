import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { ShowGrid } from '@/features/library/components/ShowCard'
import { showQueries } from '@/features/shows/queries'
import { useDebouncedValue } from '@/shared/lib/useDebouncedValue'
import { LoadError, Message } from '@/shared/ui/Message'
import { SearchField } from './SearchField'
import styles from './SearchPage.module.css'

export function SearchPage() {
  const [params, setParams] = useSearchParams()
  const [text, setText] = useState(params.get('q') ?? '')
  const query = useDebouncedValue(text.trim(), 300)
  const results = useQuery({ ...showQueries.search(query), placeholderData: keepPreviousData })

  // Keeps the address shareable, and Back returns to the same results.
  useEffect(() => {
    setParams(query ? { q: query } : {}, { replace: true, preventScrollReset: true })
    // setParams changes on every navigation, so listing it would loop.
  }, [query])

  return (
    <>
      <title>{query ? `${query} | Binge` : 'Search | Binge'}</title>
      <h1 className={styles.title}>Search</h1>
      <form
        role="search"
        className={styles.form}
        onSubmit={(event) => event.preventDefault()}
      >
        <SearchField value={text} autoFocus onChange={(event) => setText(event.target.value)} />
      </form>
      <div aria-busy={results.isFetching}>
        {!query ? (
          <p className={styles.hint}>Start typing the name of a show.</p>
        ) : results.isError ? (
          <LoadError what="search results" onRetry={() => void results.refetch()} />
        ) : results.isPending ? (
          <p className={styles.hint}>Searching…</p>
        ) : results.data.length === 0 ? (
          <Message title={`No shows match "${query}"`}>
            <p>Check the spelling, or try fewer words. Binge covers TV shows, not films.</p>
          </Message>
        ) : (
          <ShowGrid shows={results.data} />
        )}
      </div>
    </>
  )
}
