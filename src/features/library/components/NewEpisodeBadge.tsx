import { cx } from '@/shared/lib/cx'
import { hasNewEpisode } from '../model/entry'
import type { LibraryEntry } from '../model/types'
import styles from './NewEpisodeBadge.module.css'

interface NewEpisodeBadgeProps {
  entry: LibraryEntry
  className?: string
}

/** Sits on the poster of a show that aired something since the person caught up. */
export const NewEpisodeBadge = ({ entry, className }: NewEpisodeBadgeProps) =>
  hasNewEpisode(entry) && <span className={cx(styles.badge, className)}>New Episode</span>
