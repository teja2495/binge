import { minutesOf, shelfOf, timesSeen } from '@/features/library/model/entry'
import type { Entries, Shelf } from '@/features/library/model/types'

export interface ProfileStats {
  minutes: number
  /** Different episodes. Rewatching adds to `minutes` only. */
  episodes: number
  seasonsStarted: number
  rewatchedShows: number
  shelves: Record<Shelf, number>
  /** A show counts fully towards each of its genres, so these overlap. */
  genres: { name: string; minutes: number }[]
}

export function computeStats(entries: Entries): ProfileStats {
  const shelves = { want: 0, watching: 0, watched: 0, stopped: 0 }
  const genres = new Map<string, number>()
  let totalMinutes = 0
  let episodes = 0
  let seasonsStarted = 0
  let rewatchedShows = 0

  for (const entry of Object.values(entries)) {
    shelves[shelfOf(entry)]++
    const watched = Object.values(entry.watched)
    if (watched.length === 0) continue

    const minutes = minutesOf(entry)
    if (timesSeen(entry) > 1) rewatchedShows++
    totalMinutes += minutes
    episodes += watched.length
    seasonsStarted += new Set(
      watched.filter((episode) => episode.number !== null).map((episode) => episode.season),
    ).size
    for (const genre of entry.show.genres) {
      genres.set(genre, (genres.get(genre) ?? 0) + minutes)
    }
  }

  return {
    minutes: totalMinutes,
    episodes,
    seasonsStarted,
    rewatchedShows,
    shelves,
    genres: [...genres]
      .map(([name, minutes]) => ({ name, minutes }))
      .filter((genre) => genre.minutes > 0)
      .sort((a, b) => b.minutes - a.minutes),
  }
}
