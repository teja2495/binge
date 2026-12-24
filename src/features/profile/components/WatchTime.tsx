import type { CSSProperties } from 'react'
import { exactUnits, plural } from '@/shared/lib/format'
import type { ProfileStats } from '../stats'
import styles from './WatchTime.module.css'

export function WatchTime({ stats }: { stats: ProfileStats }) {
  const total = exactUnits(stats.minutes).map(([value, unit]) => plural(value, unit)).join(' ')
  const counts = [
    [stats.shelves.watched, plural(stats.shelves.watched, 'show watched', 'shows watched')],
    [stats.rewatchedShows, `${stats.rewatchedShows.toLocaleString()} seen more than once`],
    [stats.episodes, plural(stats.episodes, 'episode watched', 'episodes watched')],
    [stats.seasonsStarted, plural(stats.seasonsStarted, 'season started', 'seasons started')],
    [stats.shelves.watching, `${stats.shelves.watching.toLocaleString()} watching now`],
    [stats.shelves.want, `${stats.shelves.want.toLocaleString()} on your watchlist`],
    [stats.shelves.stopped, `${stats.shelves.stopped.toLocaleString()} stopped`],
  ] as const

  return (
    <section className={styles.time} aria-labelledby="watch-time">
      <h2 id="watch-time">Total time watched</h2>
      <p className={styles.total} style={{ '--characters': total.length } as CSSProperties}>
        {total}
      </p>
      <ul className={styles.counts}>
        {counts.map(([value, text]) => value > 0 && <li key={text}>{text}</li>)}
      </ul>
    </section>
  )
}
