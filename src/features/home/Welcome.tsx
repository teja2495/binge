import { useNavigate } from 'react-router'
import { SearchField } from '@/features/search/SearchField'
import { Hero } from '@/features/shows/components/Hero'
import { useToday } from './useToday'
import styles from './Welcome.module.css'

/** Shown when there is nothing to continue. Borrows the artwork of today's biggest show. */
export function Welcome() {
  const navigate = useNavigate()
  const { data: today } = useToday()

  return (
    <Hero show={today?.[0]} title="Never lose your place in a show" short>
      <p className={styles.intro}>
        Tick off episodes as you watch, keep a list for later, and see how much of your life went
        to television.
      </p>
      <form
        role="search"
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault()
          const query = String(new FormData(event.currentTarget).get('q') ?? '').trim()
          void navigate(query ? `/search?q=${encodeURIComponent(query)}` : '/search')
        }}
      >
        <SearchField placeholder="What are you watching?" />
      </form>
    </Hero>
  )
}
