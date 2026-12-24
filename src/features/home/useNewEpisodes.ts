import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { shelfOf } from '@/features/library/model/entry'
import { useLibraryStore } from '@/features/library/model/store'
import type { LibraryEntry, Shelf } from '@/features/library/model/types'
import { showQueries } from '@/features/shows/queries'
import { airingToday } from '@/features/shows/useToday'

/** Shows in In Progress or the Watchlist with an episode out today. */
export function useNewEpisodes(shelves: Record<Shelf, LibraryEntry[]>) {
  const queryClient = useQueryClient()
  const followed = [...new Set([...shelves.watching, ...shelves.want])]
  const hasShows = followed.length + shelves.watched.length > 0
  const { data, isError, refetch } = useQuery({ ...airingToday(), enabled: hasShows })

  // A finished show that is back today belongs in In Progress once its episode airs.
  // Checking it here moves it without waiting for the regular library sync.
  useEffect(() => {
    if (!data) return
    const { entries, sync } = useLibraryStore.getState()
    for (const { id } of data) {
      const entry = entries[id]
      if (!entry || shelfOf(entry) !== 'watched') continue
      queryClient
        .fetchQuery(showQueries.episodes(id))
        .then((episodes) => sync(entry.show, episodes))
        .catch(() => {
          // The regular sync tries again on a later visit.
        })
    }
  }, [data, queryClient])

  const airing = data && new Set(data.map((show) => show.id))
  return {
    /** Undefined while loading. */
    shows:
      followed.length === 0
        ? []
        : airing && followed.map((entry) => entry.show).filter((show) => airing.has(show.id)),
    isError: isError && followed.length > 0,
    refetch,
  }
}
