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

export interface LibraryEntry {
  show: SavedShow
  wanted: boolean
  /** Given up on part way. Marking another episode picks the show up again. */
  stopped: boolean
  /** Stars from 1 to 5, or null when not rated. */
  rating: number | null
  watched: Record<string, WatchedEpisode>
  /** Regular episodes aired as of `syncedAt`. Null until episodes have been loaded once. */
  airedCount: number | null
  addedAt: number
  syncedAt: number
}

export type Entries = Record<string, LibraryEntry>

export type Shelf = 'want' | 'watching' | 'watched' | 'stopped'
