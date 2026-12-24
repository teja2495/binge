import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { type PlacedShow, useLibraryStore } from '@/features/library/model/store'
import { airedRegular } from '@/features/shows/episodes'
import { showQueries } from '@/features/shows/queries'
import { mapPool } from '@/shared/lib/mapPool'
import type { Placement } from './listText'
import type { Pick } from './PickList'
import { type ListedTitle, rankMatches } from './titles'

/** Keeps the queue short, so cancelling stops the requests and other pages aren't held up. */
const MAX_AT_ONCE = 6

interface Progress {
  label: string
  done: number
  total: number
}

/** Looks up typed titles and saves the shows. `onError` gets a message to show. */
export function useListSaver(onError: (message: string) => void) {
  const queryClient = useQueryClient()
  const [progress, setProgress] = useState<Progress | null>(null)

  // Results are ignored once the run they belong to was cancelled or the page closed.
  const run = useRef(0)
  useEffect(() => () => void run.current++, [])

  /** Loads something for every item. Returns null when cancelled or when a request fails. */
  async function loadAll<T, R>(label: string, items: T[], load: (item: T) => Promise<R>) {
    if (items.length === 0) return []
    const id = ++run.current
    setProgress({ label, done: 0, total: items.length })
    try {
      const results = await mapPool(
        items,
        MAX_AT_ONCE,
        async (item) => {
          const result = await load(item)
          if (run.current === id) {
            setProgress((current) => current && { ...current, done: current.done + 1 })
          }
          return result
        },
        () => run.current !== id,
      )
      return run.current === id ? results : null
    } catch {
      // What did load is cached, so trying again picks up from there.
      if (run.current === id) {
        onError("Couldn't reach TVmaze. Check your connection and try again.")
      }
      return null
    } finally {
      if (run.current === id) setProgress(null)
    }
  }

  function cancel() {
    run.current++
    setProgress(null)
  }

  const findShows = <T extends { listed: ListedTitle }>(items: T[]) =>
    loadAll('Finding your shows', items, async (item): Promise<T & Pick> => {
      const { listed } = item
      const shows = await queryClient.fetchQuery(showQueries.search(listed.title))
      const matches = rankMatches(shows, listed)
      return { ...item, matches, chosen: matches[0] }
    })

  /** Returns null when nothing was saved because loading failed or was cancelled. */
  async function save(
    placements: Placement[],
    removedIds: number[] = [],
    wanted: Placement['show'][] = [],
  ) {
    const loaded = await loadAll(
      'Adding your shows',
      placements,
      async (placement): Promise<PlacedShow> => ({
        ...placement,
        allEpisodes: await queryClient.fetchQuery(showQueries.episodes(placement.show.id)),
      }),
    )
    if (!loaded) return null

    const isUnaired = ({ list, allEpisodes }: PlacedShow) =>
      list === 'watched' && airedRegular(allEpisodes).length === 0
    const added = loaded.filter((item) => !isUnaired(item))
    const unaired = loaded.filter(isUnaired).map((item) => item.show.name)

    const { entries, placeShows, addWanted, replaceAll } = useLibraryStore.getState()
    if (added.length + removedIds.length > 0) placeShows(added, removedIds)
    if (wanted.length > 0) addWanted(wanted)
    return {
      /** Shows added or moved. One that also went on the Watchlist counts once. */
      added: new Set([...added.map(({ show }) => show.id), ...wanted.map(({ id }) => id)]).size,
      /** Explains what couldn't be added, or empty. */
      note: unaired.length ? `No aired episodes listed for ${unaired.join(', ')}` : '',
      undo: { label: 'Undo', run: () => replaceAll(entries) },
    }
  }

  return { progress, cancel, findShows, save }
}
