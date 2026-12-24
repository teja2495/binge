import { ProgressRun } from '@/shared/ui/ProgressRun'
import { progressOf } from '../model/entry'
import type { LibraryEntry } from '../model/types'

export function ShowProgress({ entry }: { entry: LibraryEntry }) {
  const { watched, aired } = progressOf(entry)
  if (aired === null || aired === 0) return null
  return (
    <ProgressRun value={watched} max={aired} label={`${watched} of ${aired} episodes`} />
  )
}
