import { airedRegular } from '@/features/shows/episodes'
import type { Episode, Show } from '@/features/shows/types'
import type { Entries, LibraryEntry, SavedShow, Shelf, WatchedEpisode } from './types'

/*
 * Pure operations on a library entry. A show's shelf is always derived from its
 * watched episodes, so lists and checkboxes can never disagree.
 */

export function toSavedShow(show: SavedShow): SavedShow {
  const { id, name, genres, status, startYear, endYear, channel, runtime, poster } = show
  return { id, name, genres, status, startYear, endYear, channel, runtime, poster }
}

export function createEntry(show: Show | SavedShow, now: number): LibraryEntry {
  return {
    show: toSavedShow(show),
    wanted: false,
    stopped: false,
    rating: null,
    watched: {},
    airedCount: null,
    addedAt: now,
    syncedAt: 0,
  }
}

export function progressOf(entry: LibraryEntry): { watched: number; aired: number | null } {
  let watched = 0
  for (const id in entry.watched) if (entry.watched[id]!.number !== null) watched++
  const { airedCount } = entry
  // TVmaze can delete episodes, so never report more watched than aired.
  return { watched: airedCount === null ? watched : Math.min(watched, airedCount), aired: airedCount }
}

export function shelfOf(entry: LibraryEntry): Shelf {
  const { watched, aired } = progressOf(entry)
  if (aired !== null && aired > 0 && watched >= aired) return 'watched'
  if (Object.keys(entry.watched).length === 0) return 'want'
  return entry.stopped ? 'stopped' : 'watching'
}

/** An entry with nothing watched that isn't wanted has no reason to exist. */
const orNull = (entry: LibraryEntry): LibraryEntry | null =>
  entry.wanted || Object.keys(entry.watched).length > 0 ? entry : null

export const setWanted = (entry: LibraryEntry, wanted: boolean) => orNull({ ...entry, wanted })

export function setEpisodesWatched(
  entry: LibraryEntry,
  episodes: Episode[],
  isWatched: boolean,
  now: number,
): LibraryEntry | null {
  const watched = { ...entry.watched }
  for (const episode of episodes) {
    if (!isWatched) delete watched[episode.id]
    else
      watched[episode.id] ??= {
        season: episode.season,
        number: episode.number,
        minutes: episode.runtime ?? entry.show.runtime ?? 0,
        times: 1,
        at: now,
      }
  }
  return orNull({ ...entry, watched, stopped: entry.stopped && !isWatched })
}

/** Sets how often every episode watched so far was seen. */
export function setTimesSeen(entry: LibraryEntry, times: number): LibraryEntry {
  const watched: LibraryEntry['watched'] = {}
  for (const id in entry.watched) watched[id] = { ...entry.watched[id]!, times }
  return { ...entry, watched }
}

export const timesSeen = (entry: LibraryEntry) =>
  Object.values(entry.watched).reduce((most, episode) => Math.max(most, episode.times), 0)

/** Total watch time, rewatches included. */
export const minutesOf = (entry: LibraryEntry) =>
  Object.values(entry.watched).reduce((sum, { minutes, times }) => sum + minutes * times, 0)

export function syncEntry(
  entry: LibraryEntry,
  show: SavedShow,
  episodes: Episode[],
  now: number,
): LibraryEntry {
  return {
    ...entry,
    show: toSavedShow(show),
    airedCount: airedRegular(episodes, now).length,
    syncedAt: now,
  }
}

export function lastWatchedAt(entry: LibraryEntry): number {
  let latest = 0
  for (const id in entry.watched) latest = Math.max(latest, entry.watched[id]!.at)
  return latest
}

const lastTouched = (entry: LibraryEntry) => Math.max(entry.addedAt, lastWatchedAt(entry))

/** Every shelf, with the show touched last at the front. */
export function groupByShelf(entries: Entries): Record<Shelf, LibraryEntry[]> {
  const groups: Record<Shelf, LibraryEntry[]> = {
    want: [],
    watching: [],
    watched: [],
    stopped: [],
  }
  for (const entry of Object.values(entries)) groups[shelfOf(entry)].push(entry)
  for (const group of Object.values(groups)) group.sort((a, b) => lastTouched(b) - lastTouched(a))
  return groups
}

/** Combines two copies of the same show, keeping every watched episode from both. */
export function mergeEntries(current: LibraryEntry, incoming: LibraryEntry): LibraryEntry {
  const watched: Record<string, WatchedEpisode> = { ...incoming.watched }
  for (const [id, episode] of Object.entries(current.watched)) {
    watched[id] = { ...episode, times: Math.max(episode.times, watched[id]?.times ?? 1) }
  }
  const hasStarted = Object.keys(current.watched).length > 0
  const newer = incoming.syncedAt > current.syncedAt ? incoming : current
  return {
    ...newer,
    wanted: current.wanted || incoming.wanted,
    stopped: hasStarted ? current.stopped : incoming.stopped,
    rating: current.rating ?? incoming.rating,
    watched,
    addedAt: Math.min(current.addedAt, incoming.addedAt),
  }
}
