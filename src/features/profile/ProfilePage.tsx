import { useMemo } from 'react'
import { Link } from 'react-router'
import { BackupSection } from '@/features/backup/BackupSection'
import { useLibraryStore } from '@/features/library/model/store'
import { plural, splitMinutes } from '@/shared/lib/format'
import { GenreTime } from './components/GenreTime'
import { NameField } from './components/NameField'
import { ShowMosaic } from './components/ShowMosaic'
import styles from './ProfilePage.module.css'
import { computeStats, type ProfileStats } from './stats'

export function ProfilePage() {
  const entries = useLibraryStore((state) => state.entries)
  const stats = useMemo(() => computeStats(entries), [entries])

  return (
    <>
      <title>Profile | Binge</title>
      <NameField />
      {stats.episodes > 0 ? (
        <>
          <WatchTime stats={stats} />
          <ShowMosaic shows={stats.shows} />
          <GenreTime genres={stats.genres} />
        </>
      ) : (
        <p className={styles.empty}>
          Your watch time starts counting with the first episode you mark.{' '}
          <Link to="/search">Find a show</Link>
        </p>
      )}
      <BackupSection />
    </>
  )
}

function WatchTime({ stats }: { stats: ProfileStats }) {
  const time = splitMinutes(stats.minutes)
  const units = [
    [time.days, 'day'],
    [time.hours, 'hour'],
    [time.minutes, 'minute'],
  ] as const
  const counts = [
    [stats.episodes, plural(stats.episodes, 'episode watched', 'episodes watched')],
    [stats.shelves.watched, plural(stats.shelves.watched, 'show finished', 'shows finished')],
    [stats.shelves.watching, plural(stats.shelves.watching, 'show in progress', 'shows in progress')],
    [stats.seasonsStarted, plural(stats.seasonsStarted, 'season started', 'seasons started')],
    [stats.shelves.want, plural(stats.shelves.want, 'show to watch', 'shows to watch')],
  ] as const

  return (
    <section className={styles.time} aria-labelledby="watch-time">
      <h2 id="watch-time">Total watch time</h2>
      <p className={styles.total}>
        {units
          .filter(([value], index) => value > 0 || index === units.length - 1)
          .map(([value, unit]) => (
            <span key={unit}>
              <strong>{value.toLocaleString()}</strong> {value === 1 ? unit : `${unit}s`}
            </span>
          ))}
      </p>
      <ul className={styles.counts}>
        {counts.map(([value, text]) => value > 0 && <li key={text}>{text}</li>)}
      </ul>
    </section>
  )
}
