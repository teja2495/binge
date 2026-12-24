import { Hero } from '@/features/shows/components/Hero'
import { useToday } from '@/features/shows/useToday'
import styles from './Welcome.module.css'

/** Shown when there is nothing to continue. Borrows the artwork of today's biggest show. */
export function Welcome() {
  const { data: today } = useToday()

  return (
    <Hero show={today?.[0]} title="Never lose your place in a show" size="compact">
      <p className={styles.intro}>
        Tick off episodes as you watch, keep a list for later, and see how much of your life went
        to television.
      </p>
    </Hero>
  )
}
