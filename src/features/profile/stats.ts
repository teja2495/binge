import { minutesOf } from '@/features/library/model/entry'
import type { Entries } from '@/features/library/model/types'

export interface ProfileStats {
  minutes: number
  /** Shows with at least one watched episode, finished or not. */
  shows: number
  /** Different episodes. Rewatching adds to `minutes` only. */
  episodes: number
  seasonsStarted: number
}

export function computeStats(entries: Entries): ProfileStats {
  let minutes = 0
  let episodes = 0
  let seasonsStarted = 0
  let shows = 0

  for (const entry of Object.values(entries)) {
    const watched = Object.values(entry.watched)
    if (watched.length === 0) continue

    shows++
    minutes += minutesOf(entry)
    episodes += watched.length
    seasonsStarted += new Set(
      watched.filter((episode) => episode.number !== null).map((episode) => episode.season),
    ).size
  }

  return { minutes, episodes, seasonsStarted, shows }
}
