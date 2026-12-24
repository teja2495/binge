import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { airedRegular, unwatchedBefore } from '@/features/shows/episodes'
import { showQueries } from '@/features/shows/queries'
import type { Episode, Show } from '@/features/shows/types'
import { plural } from '@/shared/lib/format'
import { showToast } from '@/shared/ui/toastStore'
import { askAboutEarlier } from './earlierPromptStore'
import { clearProgress } from './model/entry'
import { useLibraryStore } from './model/store'
import type { SavedShow, Shelf } from './model/types'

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
    notify(`${wanted ? 'Added' : 'Removed'} ${show.name} ${wanted ? 'to' : 'from'} your watchlist`)
  }

  function setStopped(stopped: boolean) {
    const notify = undoable()
    useLibraryStore.getState().setStopped(show.id, stopped)
    notify(`Moved ${show.name} to ${stopped ? 'Stopped Watching' : 'In Progress'}`)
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
    restore(show.id, clearProgress(entry))
    notify(`Marked ${show.name} as not watched`)
  }

  /** Leaves the show on any other list it's on. */
  function removeFromList(shelf: Shelf) {
    if (shelf === 'want') return setWanted(false)
    const { entries, restore } = useLibraryStore.getState()
    const entry = entries[show.id]
    if (!entry) return
    const notify = undoable()
    restore(show.id, clearProgress(entry))
    notify(`Removed ${show.name} from this list`)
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

    const entry = useLibraryStore.getState().entries[show.id]
    const earlier = unwatchedBefore(episode, all, entry?.watched ?? {})
    if (earlier.length === 0 || entry?.earlier === 'leave') return

    const markEarlier = () => {
      const notify = undoable()
      setWatched(show, earlier, true, all)
      notify(`Marked ${plural(earlier.length, 'earlier episode')} of ${show.name} as watched`)
    }
    if (entry?.earlier === 'mark') return markEarlier()

    askAboutEarlier({
      showName: show.name,
      count: earlier.length,
      onAnswer: (choice, remember) => {
        // Marking comes first, so undoing it also forgets the choice.
        if (choice === 'mark') markEarlier()
        if (remember) useLibraryStore.getState().setEarlier(show.id, choice)
      },
    })
  }

  return {
    isPending,
    setWanted,
    setStopped,
    markShowWatched,
    clearWatched,
    removeFromList,
    remove,
    setGroupWatched,
    setEpisodeWatched,
  }
}
