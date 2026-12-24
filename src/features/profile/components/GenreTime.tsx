import { formatMinutes } from '@/shared/lib/format'
import type { ProfileStats } from '../stats'
import styles from './GenreTime.module.css'

const MAX_GENRES = 7

export function GenreTime({ genres }: { genres: ProfileStats['genres'] }) {
  const longest = genres[0]?.minutes
  if (!longest) return null

  return (
    <section className={styles.chart} aria-labelledby="genres">
      <h2 id="genres">Time by genre</h2>
      <ol className={styles.genres}>
        {genres.slice(0, MAX_GENRES).map(({ name, minutes }) => (
          <li key={name}>
            <span>{name}</span>
            <span className={styles.value}>{formatMinutes(minutes)}</span>
            <span className={styles.genreBar} style={{ width: `${(minutes / longest) * 100}%` }} />
          </li>
        ))}
      </ol>
      <p className={styles.note}>Shows with several genres count towards each one.</p>
    </section>
  )
}
