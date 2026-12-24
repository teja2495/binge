import { mergeEntries } from '@/features/library/model/entry'
import { useLibraryStore } from '@/features/library/model/store'
import type { Entries } from '@/features/library/model/types'
import { NO_DRAFTS, useProfileStore } from '@/features/profile/profileStore'
import { localDateKey } from '@/shared/lib/format'
import type { Backup } from './format'

export type ImportMode = 'merge' | 'replace'

export async function exportProfile(): Promise<void> {
  const { createBackup } = await import('./format')
  const backup = createBackup(
    useProfileStore.getState().name,
    useLibraryStore.getState().entries,
  )
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = `binge-profile-${localDateKey()}.json`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1_000)
}

export async function readBackup(file: File): Promise<Backup | null> {
  const { parseBackup } = await import('./format')
  return parseBackup(await file.text())
}

export function mergeLibraries(current: Entries, incoming: Entries): Entries {
  const merged = { ...current }
  for (const [id, entry] of Object.entries(incoming)) {
    const existing = merged[id]
    merged[id] = existing ? mergeEntries(existing, entry) : entry
  }
  return merged
}

/** Applies an import and returns a function that undoes it. */
export function importBackup(backup: Backup, mode: ImportMode): () => void {
  const library = useLibraryStore.getState()
  const profile = useProfileStore.getState()

  library.replaceAll(
    mode === 'replace' ? backup.library : mergeLibraries(library.entries, backup.library),
  )
  profile.setName(mode === 'replace' ? backup.profile.name : profile.name || backup.profile.name)

  return () => {
    library.replaceAll(library.entries)
    profile.setName(profile.name)
  }
}

/** Empties the library and profile, as on a first visit. Returns a function that undoes it. */
export function resetEverything(): () => void {
  const { entries, replaceAll } = useLibraryStore.getState()
  const { name, isOnboarded, onboardingStep, onboardingDrafts } = useProfileStore.getState()
  replaceAll({})
  useProfileStore.setState({
    name: '',
    isOnboarded: false,
    onboardingStep: 0,
    onboardingDrafts: NO_DRAFTS,
  })
  return () => {
    replaceAll(entries)
    useProfileStore.setState({ name, isOnboarded, onboardingStep, onboardingDrafts })
  }
}
