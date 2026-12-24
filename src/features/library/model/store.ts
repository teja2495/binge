import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Episode, Show } from '@/features/shows/types'
import { safeLocalStorage } from '@/shared/lib/safeStorage'
import { createEntry, setEpisodesWatched, setWanted, syncEntry } from './entry'
import type { Entries, LibraryEntry, SavedShow } from './types'

const STORAGE_KEY = 'binge.library'

interface LibraryState {
  entries: Entries
  setWanted: (show: Show | SavedShow, wanted: boolean) => void
  /** `allEpisodes` is the show's full list, used to keep progress accurate. */
  setWatched: (
    show: Show | SavedShow,
    episodes: Episode[],
    isWatched: boolean,
    allEpisodes: Episode[],
  ) => void
  sync: (show: SavedShow, allEpisodes: Episode[]) => void
  /** Puts an entry back exactly as it was, or removes it when given null. */
  restore: (showId: number, entry: LibraryEntry | null) => void
  replaceAll: (entries: Entries) => void
}

function withEntry(entries: Entries, id: number, entry: LibraryEntry | null): Entries {
  const next = { ...entries }
  if (entry) next[id] = entry
  else delete next[id]
  return next
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set) => ({
      entries: {},
      setWanted: (show, wanted) =>
        set(({ entries }) => {
          const entry = entries[show.id] ?? createEntry(show, Date.now())
          return { entries: withEntry(entries, show.id, setWanted(entry, wanted)) }
        }),
      setWatched: (show, episodes, isWatched, allEpisodes) =>
        set(({ entries }) => {
          const now = Date.now()
          const entry = entries[show.id] ?? createEntry(show, now)
          const synced = syncEntry(entry, show, allEpisodes, now)
          return {
            entries: withEntry(
              entries,
              show.id,
              setEpisodesWatched(synced, episodes, isWatched, now),
            ),
          }
        }),
      sync: (show, allEpisodes) =>
        set((state) => {
          const entry = state.entries[show.id]
          if (!entry) return state
          const synced = syncEntry(entry, show, allEpisodes, Date.now())
          return { entries: withEntry(state.entries, show.id, synced) }
        }),
      restore: (showId, entry) =>
        set(({ entries }) => ({ entries: withEntry(entries, showId, entry) })),
      replaceAll: (entries) => set({ entries }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: ({ entries }) => ({ entries }),
    },
  ),
)

/** Picks up changes made in another tab, so tabs don't overwrite each other. */
export function syncLibraryAcrossTabs(): void {
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) void useLibraryStore.persist.rehydrate()
  })
}

export const useLibraryEntry = (showId: number) =>
  useLibraryStore((state) => state.entries[showId])
