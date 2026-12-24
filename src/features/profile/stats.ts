import { shelfOf } from '@/features/library/model/entry'
import type { Entries, SavedShow } from '@/features/library/model/types'

export interface ShowTime {
  show: SavedShow
  minutes: number
  episodes: number
}

export interface ProfileStats {
  minutes: number
  episodes: number
  seasonsStarted: number
  shelves: { want: number; watching: number; watched: number }
  /** Shows with watch time, longest first. */
  shows: ShowTime[]
  /** A show counts fully towards each of its genres, so these overlap. */
  genres: { name: string; minutes: number }[]
}

export function computeStats(entries: Entries): ProfileStats {
  const shelves = { want: 0, watching: 0, watched: 0 }
  const shows: ShowTime[] = []
  const genres = new Map<string, number>()
  let seasonsStarted = 0

  for (const entry of Object.values(entries)) {
    shelves[shelfOf(entry)]++
    const watched = Object.values(entry.watched)
    if (watched.length === 0) continue

    const minutes = watched.reduce((sum, episode) => sum + episode.minutes, 0)
    shows.push({ show: entry.show, minutes, episodes: watched.length })
    seasonsStarted += new Set(
      watched.filter((episode) => episode.number !== null).map((episode) => episode.season),
    ).size
    for (const genre of entry.show.genres) {
      genres.set(genre, (genres.get(genre) ?? 0) + minutes)
    }
  }

  return {
    minutes: shows.reduce((sum, item) => sum + item.minutes, 0),
    episodes: shows.reduce((sum, item) => sum + item.episodes, 0),
    seasonsStarted,
    shelves,
    shows: shows.sort((a, b) => b.minutes - a.minutes),
    genres: [...genres]
      .map(([name, minutes]) => ({ name, minutes }))
      .filter((genre) => genre.minutes > 0)
      .sort((a, b) => b.minutes - a.minutes),
  }
}
