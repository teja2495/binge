import type { CSSProperties } from 'react'
import { exactUnits, plural } from '@/shared/lib/format'
import type { ProfileStats } from '../stats'
import styles from './WatchTime.module.css'

export function WatchTime({ stats }: { stats: ProfileStats }) {
  const total = exactUnits(stats.minutes).map(([value, unit]) => plural(value, unit)).join(' ')
  const counts = [
    [stats.shows, plural(stats.shows, 'show')],
    [stats.episodes, plural(stats.episodes, 'episode')],
    [stats.seasonsStarted, plural(stats.seasonsStarted, 'season')],
  ] as const

  return (
    <section className={styles.time} aria-labelledby="watch-time">
      <h2 id="watch-time">Total time spent watching TV shows</h2>
      <p className={styles.total} style={{ '--characters': total.length } as CSSProperties}>
        {total}
      </p>
      <ul className={styles.counts}>
        {counts.map(([value, text]) => value > 0 && <li key={text}>{text}</li>)}
      </ul>
    </section>
  )
}
