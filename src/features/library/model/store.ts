import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Episode, Show } from '@/features/shows/types'
import { safeLocalStorage } from '@/shared/lib/safeStorage'
import { createEntry, setEpisodesWatched, setTimesSeen, setWanted, syncEntry } from './entry'
import type { Entries, LibraryEntry, SavedShow } from './types'

const STORAGE_KEY = 'binge.library'

export interface AddedShow {
  show: Show | SavedShow
  /** The episodes to mark. */
  episodes: Episode[]
  allEpisodes: Episode[]
  /** Null leaves the count of a show already in the library alone. */
  times: number | null
}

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
  /** Marks many shows in one save. */
  addWatched: (shows: AddedShow[]) => void
  /** These two only affect shows already in the library. */
  setStopped: (showId: number, stopped: boolean) => void
  setRating: (showId: number, rating: number | null) => void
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

function patchEntry(entries: Entries, id: number, patch: Partial<LibraryEntry>): Entries {
  const entry = entries[id]
  return entry ? withEntry(entries, id, { ...entry, ...patch }) : entries
}

/** Version 1 didn't record how often an episode was seen. */
const addTimesSeen = (entries: Entries): Entries =>
  Object.fromEntries(Object.entries(entries).map(([id, entry]) => [id, setTimesSeen(entry, 1)]))

/** Versions 1 and 2 had no ratings and no way to stop a show. */
const addStoppedAndRating = (entries: Entries): Entries =>
  Object.fromEntries(
    Object.entries(entries).map(([id, entry]) => [id, { ...entry, stopped: false, rating: null }]),
  )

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
      addWatched: (shows) =>
        set(({ entries }) => {
          const now = Date.now()
          const next = { ...entries }
          shows.forEach(({ show, episodes, allEpisodes, times }, index) => {
            // A millisecond apart, so the shelf keeps the order they were listed in.
            const at = now - index
            const synced = syncEntry(next[show.id] ?? createEntry(show, at), show, allEpisodes, at)
            const marked = setEpisodesWatched(synced, episodes, true, at)
            if (marked) next[show.id] = times === null ? marked : setTimesSeen(marked, times)
          })
          return { entries: next }
        }),
      setStopped: (showId, stopped) =>
        set(({ entries }) => ({ entries: patchEntry(entries, showId, { stopped }) })),
      setRating: (showId, rating) =>
        set(({ entries }) => ({ entries: patchEntry(entries, showId, { rating }) })),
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
      version: 3,
      migrate: (saved, version) => {
        let { entries } = saved as { entries: Entries }
        if (version < 2) entries = addTimesSeen(entries)
        if (version < 3) entries = addStoppedAndRating(entries)
        return { entries }
      },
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
