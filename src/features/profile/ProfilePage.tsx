import { useMemo } from 'react'
import { Link } from 'react-router'
import { BackupSection } from '@/features/backup/BackupSection'
import { useLibraryStore } from '@/features/library/model/store'
import { GenreTime } from './components/GenreTime'
import { NameField } from './components/NameField'
import { WatchTime } from './components/WatchTime'
import styles from './ProfilePage.module.css'
import { computeStats } from './stats'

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
