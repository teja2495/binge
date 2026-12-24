import type { Show } from '@/features/shows/types'

/** The part of a show worth keeping, so the library renders without any requests. */
export type SavedShow = Pick<
  Show,
  'id' | 'name' | 'genres' | 'status' | 'startYear' | 'endYear' | 'channel' | 'runtime' | 'poster'
>

export interface WatchedEpisode {
  season: number
  /** Null for specials. They add watch time but don't count towards progress. */
  number: number | null
  /** Length of the episode, counted once however often it was seen. */
  minutes: number
  /** How often it was seen, at least 1. */
  times: number
  /** When it was marked, in epoch milliseconds. */
  at: number
}

/** What to do with unmarked earlier episodes when a later one is marked. */
export type EarlierChoice = 'mark' | 'leave'

export interface LibraryEntry {
  show: SavedShow
  /** On the Watchlist. Stays set until the person takes it off, whatever they watch. */
  wanted: boolean
  /** Put on a list as being watched, which keeps it there with no episodes marked. */
  started: boolean
  /** Given up on part way. Marking another episode picks the show up again. */
  stopped: boolean
  /** Stars from 1 to 5, or null when not rated. */
  rating: number | null
  /** The remembered choice for this show, or null to ask each time. */
  earlier: EarlierChoice | null
  watched: Record<string, WatchedEpisode>
  /** Regular episodes aired as of `syncedAt`. Null until episodes have been loaded once. */
  airedCount: number | null
  /** When the earliest aired episode not yet watched came out, as of `syncedAt`. Null if none. */
  unseenSince: number | null
  addedAt: number
  syncedAt: number
}

export type Entries = Record<string, LibraryEntry>

export type Shelf = 'want' | 'watching' | 'watched' | 'stopped'

/** The lists a person can fill by typing titles. */
export type TypedList = Exclude<Shelf, 'want'>
