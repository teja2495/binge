import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { sleep } from '@/api/tvmaze/rateLimiter'
import { showQueries } from '@/features/shows/queries'
import { shelfOf } from './model/entry'
import { useLibraryStore } from './model/store'

const STALE_AFTER_MS = 12 * 60 * 60 * 1000
const MAX_PER_VISIT = 25
/** Leaves most of the rate limit free for whatever the person is doing. */
const GAP_MS = 1_500

/** Quietly checks started shows for new episodes, stalest first. */
export function useLibrarySync(): void {
  const queryClient = useQueryClient()

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function run() {
      const { entries, sync } = useLibraryStore.getState()
      const stale = Object.values(entries)
        .filter(
          (entry) =>
            entry.show.status !== 'Ended' &&
            Object.keys(entry.watched).length > 0 &&
            shelfOf(entry) !== 'stopped' &&
            Date.now() - entry.syncedAt > STALE_AFTER_MS,
        )
        .sort((a, b) => a.syncedAt - b.syncedAt)
        .slice(0, MAX_PER_VISIT)

      for (const { show } of stale) {
        await sleep(GAP_MS, signal)
        try {
          sync(show, await queryClient.fetchQuery(showQueries.episodes(show.id)))
        } catch {
          // Offline or removed from TVmaze. The next visit tries again.
        }
      }
    }

    run().catch(() => {
      // Aborted because the app unmounted.
    })
    return () => controller.abort()
  }, [queryClient])
}
