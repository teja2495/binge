import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { airedRegular, unwatchedBefore } from '@/features/shows/episodes'
import { showQueries } from '@/features/shows/queries'
import type { Episode, Show } from '@/features/shows/types'
import { plural } from '@/shared/lib/format'
import { showToast } from '@/shared/ui/toastStore'
import { useLibraryStore } from './model/store'
import type { SavedShow } from './model/types'

/** Every way to change a show in the library. Bulk changes can be undone. */
export function useShowActions(show: Show | SavedShow) {
  const queryClient = useQueryClient()
  const [isPending, setPending] = useState(false)

  /** Remembers the entry now, and returns a toast that can bring it back. */
  function undoable() {
    const { entries, restore } = useLibraryStore.getState()
    const before = entries[show.id] ?? null
    return (message: string) =>
      showToast(message, { label: 'Undo', run: () => restore(show.id, before) })
  }

  function setWanted(wanted: boolean) {
    const notify = undoable()
    useLibraryStore.getState().setWanted(show, wanted)
    notify(wanted ? `Added ${show.name} to your watchlist` : `Removed ${show.name}`)
  }

  function setStopped(stopped: boolean) {
    const notify = undoable()
    useLibraryStore.getState().setStopped(show.id, stopped)
    notify(`Moved ${show.name} to ${stopped ? 'Stopped Watching' : 'Continue Watching'}`)
  }

  async function markShowWatched() {
    setPending(true)
    try {
      const all = await queryClient.fetchQuery(showQueries.episodes(show.id))
      const aired = airedRegular(all)
      if (aired.length === 0) {
        showToast(`No episodes of ${show.name} have aired yet`)
        return
      }
      const notify = undoable()
      useLibraryStore.getState().setWatched(show, aired, true, all)
      notify(`Marked ${plural(aired.length, 'episode')} of ${show.name} as watched`)
    } catch {
      showToast(`Couldn't load the episodes of ${show.name}. Check your connection and try again.`)
    } finally {
      setPending(false)
    }
  }

  function clearWatched() {
    const { entries, restore } = useLibraryStore.getState()
    const entry = entries[show.id]
    if (!entry) return
    const notify = undoable()
    restore(show.id, entry.wanted ? { ...entry, watched: {} } : null)
    notify(`Marked ${show.name} as not watched`)
  }

  function remove() {
    const notify = undoable()
    useLibraryStore.getState().restore(show.id, null)
    notify(`Removed ${show.name} from your library`)
  }

  function setGroupWatched(label: string, episodes: Episode[], isWatched: boolean, all: Episode[]) {
    const notify = undoable()
    useLibraryStore.getState().setWatched(show, episodes, isWatched, all)
    notify(`Marked ${label} as ${isWatched ? 'watched' : 'not watched'}`)
  }

  function setEpisodeWatched(episode: Episode, isWatched: boolean, all: Episode[]) {
    const { setWatched } = useLibraryStore.getState()
    setWatched(show, [episode], isWatched, all)
    if (!isWatched) return

    const watched = useLibraryStore.getState().entries[show.id]?.watched ?? {}
    const earlier = unwatchedBefore(episode, all, watched)
    if (earlier.length > 0) {
      showToast(`${plural(earlier.length, 'earlier episode')} not marked yet`, {
        label: earlier.length === 1 ? 'Mark it too' : 'Mark them too',
        run: () => setWatched(show, earlier, true, all),
      })
    }
  }

  return {
    isPending,
    setWanted,
    setStopped,
    markShowWatched,
    clearWatched,
    remove,
    setGroupWatched,
    setEpisodeWatched,
  }
}
