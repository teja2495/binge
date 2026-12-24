import { ProgressBar } from '@/shared/ui/ProgressRun'
import { progressOf } from '../model/entry'
import type { LibraryEntry } from '../model/types'
import styles from './ShowProgress.module.css'

/** A bar along the bottom of the nearest positioned parent, which is the show's poster. */
export function ShowProgress({ entry }: { entry: LibraryEntry }) {
  const { watched, aired } = progressOf(entry)
  if (aired === null || aired === 0) return null
  return (
    <span className={styles.progress}>
      <ProgressBar value={watched} max={aired} label={`${watched} of ${aired} episodes`} />
    </span>
  )
}
