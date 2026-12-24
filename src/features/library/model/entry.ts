import { airedAt, airedRegular } from '@/features/shows/episodes'
import type { Episode, Show } from '@/features/shows/types'
import type { Entries, LibraryEntry, SavedShow, Shelf, TypedList, WatchedEpisode } from './types'

/*
 * Pure operations on a library entry. A show's shelf is always derived from its
 * watched episodes, so lists and checkboxes can never disagree. The one exception is a
 * show someone says they started without marking any episodes, which `started` records.
 */

export function toSavedShow(show: SavedShow): SavedShow {
  const { id, name, genres, status, startYear, endYear, channel, runtime, poster } = show
  return { id, name, genres, status, startYear, endYear, channel, runtime, poster }
}

export function createEntry(show: Show | SavedShow, now: number): LibraryEntry {
  return {
    show: toSavedShow(show),
    wanted: false,
    started: false,
    stopped: false,
    rating: null,
    earlier: null,
    watched: {},
    airedCount: null,
    unseenSince: null,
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
  if (!entry.started && Object.keys(entry.watched).length === 0) return 'want'
  return entry.stopped ? 'stopped' : 'watching'
}

/**
 * True when a show the person was caught up with has aired something since. Episodes they
 * hadn't got to when they last watched don't count as new.
 */
export const hasNewEpisode = (entry: LibraryEntry) =>
  shelfOf(entry) === 'watching' &&
  Object.keys(entry.watched).length > 0 &&
  entry.unseenSince !== null &&
  entry.unseenSince > lastWatchedAt(entry)

/** An entry with nothing watched that isn't wanted or started has no reason to exist. */
const orNull = (entry: LibraryEntry): LibraryEntry | null =>
  entry.wanted || entry.started || Object.keys(entry.watched).length > 0 ? entry : null

export const setWanted = (entry: LibraryEntry, wanted: boolean) => orNull({ ...entry, wanted })

/** Takes a show off the list its progress put it on. It stays on the Watchlist if it was there. */
export const clearProgress = (entry: LibraryEntry) =>
  orNull({ ...entry, watched: {}, started: false, stopped: false })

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

/**
 * Moves an entry to a list. Finished is derived from the marked episodes, so taking a
 * finished show off that list clears them. Returns null if nothing has aired to finish.
 */
export function placeOn(
  entry: LibraryEntry,
  list: TypedList,
  allEpisodes: Episode[],
  now: number,
): LibraryEntry | null {
  if (list === 'watched') {
    const aired = airedRegular(allEpisodes, now)
    return aired.length > 0 ? setEpisodesWatched(entry, aired, true, now) : null
  }
  const watched = shelfOf(entry) === 'watched' ? {} : entry.watched
  return { ...entry, watched, started: true, stopped: list === 'stopped' }
}

/** Sets how often every episode watched so far was seen. */
export function setTimesSeen(entry: LibraryEntry, times: number): LibraryEntry {
  const watched: LibraryEntry['watched'] = {}
  for (const id in entry.watched) watched[id] = { ...entry.watched[id]!, times }
  return { ...entry, watched }
}

/** As many as fit in the typed lists, which read up to two digits. */
export const MAX_TIMES = 99

/**
 * Adds a viewing of the given watched episodes, or takes one away. Without `ids` that is
 * every episode watched so far. Each keeps at least one viewing.
 */
export function changeTimesSeen(
  entry: LibraryEntry,
  by: 1 | -1,
  ids: Iterable<number | string> = Object.keys(entry.watched),
): LibraryEntry {
  const watched = { ...entry.watched }
  for (const id of ids) {
    const episode = watched[id]
    if (!episode) continue
    watched[id] = { ...episode, times: Math.min(MAX_TIMES, Math.max(1, episode.times + by)) }
  }
  return { ...entry, watched }
}

/**
 * How often most of these episodes were seen. Watching one season again doesn't raise the
 * count of a long show, and a new episode doesn't reset it.
 */
export function usualTimes(episodes: WatchedEpisode[]): number {
  const times = episodes.map((episode) => episode.times).sort((a, b) => a - b)
  return times[Math.floor((times.length - 1) / 2)] ?? 0
}

export const timesSeen = (entry: LibraryEntry) => usualTimes(Object.values(entry.watched))

/** Total watch time, rewatches included. */
export const minutesOf = (entry: LibraryEntry) =>
  Object.values(entry.watched).reduce((sum, { minutes, times }) => sum + minutes * times, 0)

export function syncEntry(
  entry: LibraryEntry,
  show: SavedShow,
  episodes: Episode[],
  now: number,
): LibraryEntry {
  const aired = airedRegular(episodes, now)
  const unseen = aired.filter((episode) => !(episode.id in entry.watched)).map(airedAt)
  return {
    ...entry,
    show: toSavedShow(show),
    airedCount: aired.length,
    unseenSince: unseen.length > 0 ? unseen.reduce((a, b) => Math.min(a, b)) : null,
    syncedAt: now,
  }
}

export function lastWatchedAt(entry: LibraryEntry): number {
  let latest = 0
  for (const id in entry.watched) latest = Math.max(latest, entry.watched[id]!.at)
  return latest
}

const lastTouched = (entry: LibraryEntry) => Math.max(entry.addedAt, lastWatchedAt(entry))

/**
 * Every shelf, with the show touched last at the front. Shows with a new episode go before
 * the rest of In Progress, newest first, so they aren't lost at the end. The Watchlist also holds shows that
 * have been started, so those appear on two shelves. It keeps the order they were added in.
 */
export function groupByShelf(entries: Entries): Record<Shelf, LibraryEntry[]> {
  const groups: Record<Shelf, LibraryEntry[]> = {
    want: [],
    watching: [],
    watched: [],
    stopped: [],
  }
  for (const entry of Object.values(entries)) {
    const shelf = shelfOf(entry)
    groups[shelf].push(entry)
    if (entry.wanted && shelf !== 'want') groups.want.push(entry)
  }
  for (const group of Object.values(groups)) group.sort((a, b) => lastTouched(b) - lastTouched(a))
  const newSince = new Map(
    groups.watching.map((entry) => [entry, hasNewEpisode(entry) ? entry.unseenSince! : 0]),
  )
  groups.watching.sort((a, b) => newSince.get(b)! - newSince.get(a)!)
  groups.want.sort((a, b) => b.addedAt - a.addedAt)
  return groups
}

/** Combines two copies of the same show, keeping every watched episode from both. */
export function mergeEntries(current: LibraryEntry, incoming: LibraryEntry): LibraryEntry {
  const watched: Record<string, WatchedEpisode> = { ...incoming.watched }
  for (const [id, episode] of Object.entries(current.watched)) {
    watched[id] = { ...episode, times: Math.max(episode.times, watched[id]?.times ?? 1) }
  }
  const hasStarted = current.started || Object.keys(current.watched).length > 0
  const newer = incoming.syncedAt > current.syncedAt ? incoming : current
  return {
    ...newer,
    wanted: current.wanted || incoming.wanted,
    started: current.started || incoming.started,
    stopped: hasStarted ? current.stopped : incoming.stopped,
    rating: current.rating ?? incoming.rating,
    earlier: current.earlier ?? incoming.earlier,
    watched,
    addedAt: Math.min(current.addedAt, incoming.addedAt),
  }
}
