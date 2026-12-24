import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Episode, Show } from '@/features/shows/types'
import { accountKey } from '@/shared/lib/account'
import { safeLocalStorage } from '@/shared/lib/safeStorage'
import {
  changeTimesSeen, clearProgress, createEntry, placeOn, setEpisodesWatched, setTimesSeen, setWanted, syncEntry,
} from './entry'
import type { EarlierChoice, Entries, LibraryEntry, SavedShow, TypedList } from './types'

const STORAGE_KEY = accountKey('binge.library')

export interface PlacedShow {
  show: Show | SavedShow
  list: TypedList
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
  /** Moves many shows to their lists, and takes others off theirs, in one save. */
  placeShows: (shows: PlacedShow[], removedIds?: number[]) => void
  /** Puts many shows on the Watchlist in one save. */
  addWanted: (shows: (Show | SavedShow)[]) => void
  /** These four only affect shows already in the library. */
  setStopped: (showId: number, stopped: boolean) => void
  setRating: (showId: number, rating: number | null) => void
  setEarlier: (showId: number, earlier: EarlierChoice | null) => void
  /** Changes every watched episode, or only those in `episodeIds`. */
  changeTimesSeen: (showId: number, by: 1 | -1, episodeIds?: number[]) => void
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

/** Versions 1 to 3 could only start a show by marking an episode. */
const addStarted = (entries: Entries): Entries =>
  Object.fromEntries(
    Object.entries(entries).map(([id, entry]) => [id, { ...entry, started: false }]),
  )

/** Versions 1 to 4 always asked about earlier episodes. */
const addEarlier = (entries: Entries): Entries =>
  Object.fromEntries(
    Object.entries(entries).map(([id, entry]) => [id, { ...entry, earlier: null }]),
  )

/**
 * Versions 1 to 5 didn't record when unseen episodes aired. Clearing `syncedAt` makes the
 * library sync fill it in on the next visits.
 */
const addUnseenSince = (entries: Entries): Entries =>
  Object.fromEntries(
    Object.entries(entries).map(([id, entry]) => [id, { ...entry, unseenSince: null, syncedAt: 0 }]),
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
      placeShows: (shows, removedIds = []) =>
        set(({ entries }) => {
          const now = Date.now()
          const next = { ...entries }
          for (const id of removedIds) {
            const kept = next[id] && clearProgress(next[id])
            if (kept) next[id] = kept
            else delete next[id]
          }
          shows.forEach(({ show, list, allEpisodes, times }, index) => {
            // A millisecond apart, so the shelf keeps the order they were listed in.
            const at = now - index
            const synced = syncEntry(next[show.id] ?? createEntry(show, at), show, allEpisodes, at)
            const placed = placeOn(synced, list, allEpisodes, at)
            if (placed) next[show.id] = times === null ? placed : setTimesSeen(placed, times)
          })
          return { entries: next }
        }),
      addWanted: (shows) =>
        set(({ entries }) => {
          const now = Date.now()
          const next = { ...entries }
          shows.forEach((show, index) => {
            // A millisecond apart, so the Watchlist keeps the order they were listed in.
            next[show.id] = { ...(next[show.id] ?? createEntry(show, now - index)), wanted: true }
          })
          return { entries: next }
        }),
      setStopped: (showId, stopped) =>
        set(({ entries }) => ({ entries: patchEntry(entries, showId, { stopped }) })),
      setRating: (showId, rating) =>
        set(({ entries }) => ({ entries: patchEntry(entries, showId, { rating }) })),
      setEarlier: (showId, earlier) =>
        set(({ entries }) => ({ entries: patchEntry(entries, showId, { earlier }) })),
      changeTimesSeen: (showId, by, episodeIds) =>
        set(({ entries }) => {
          const entry = entries[showId]
          if (!entry) return {}
          const changed = changeTimesSeen(entry, by, episodeIds)
          return { entries: withEntry(entries, showId, changed) }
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
      version: 6,
      migrate: (saved, version) => {
        let { entries } = saved as { entries: Entries }
        if (version < 2) entries = addTimesSeen(entries)
        if (version < 3) entries = addStoppedAndRating(entries)
        if (version < 4) entries = addStarted(entries)
        if (version < 5) entries = addEarlier(entries)
        if (version < 6) entries = addUnseenSince(entries)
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
