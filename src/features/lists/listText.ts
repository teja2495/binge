import { groupByShelf, shelfOf, timesSeen } from '@/features/library/model/entry'
import type { Entries, SavedShow, Shelf, TypedList } from '@/features/library/model/types'
import { formatTitle, type ListedTitle, parseTitles, titleKey } from './titles'

/*
 * The library as editable text, and the changes an edited text asks for. A show counts as
 * moved or removed only compared to the text the person started from, never to changes
 * made elsewhere in the meantime.
 */

export interface KnownShow {
  show: SavedShow
  shelf: Shelf
  /** As written in the text. Null when there was no number. */
  times: number | null
}

export interface Placement {
  show: SavedShow
  list: TypedList
  times: number | null
}

export interface LibraryText {
  text: Record<TypedList, string>
  /** By title key. Shows that share a name and year share a key. */
  known: Map<string, KnownShow[]>
}

export function writeLibrary(entries: Entries): LibraryText {
  const nameCounts = new Map<string, number>()
  const nameOf = (show: SavedShow) => show.name.toLowerCase()
  for (const { show } of Object.values(entries)) {
    nameCounts.set(nameOf(show), (nameCounts.get(nameOf(show)) ?? 0) + 1)
  }

  const known: LibraryText['known'] = new Map()
  const shelves = groupByShelf(entries)
  // A started show is known by the list its progress puts it on.
  shelves.want = shelves.want.filter((entry) => shelfOf(entry) === 'want')
  const write = (shelf: Shelf) =>
    shelves[shelf]
      .map((entry) => {
        const { show } = entry
        const year = nameCounts.get(nameOf(show))! > 1 ? show.startYear : null
        const label = formatTitle(show.name, year, shelf === 'watched' ? timesSeen(entry) : null)
        const listed = parseTitles(label)[0]
        if (listed) {
          const key = titleKey(listed)
          known.set(key, [...(known.get(key) ?? []), { show, shelf, times: listed.times }])
        }
        return label
      })
      .join(', ')

  write('want')
  return {
    text: { watched: write('watched'), watching: write('watching'), stopped: write('stopped') },
    known,
  }
}

/** The library shows a title on `list` stands for. Empty when it has to be looked up. */
export function findKnown(known: LibraryText['known'], listed: ListedTitle, list: TypedList) {
  const shows = known.get(titleKey(listed)) ?? []
  const onList = shows.filter((show) => show.shelf === list)
  return onList.length > 0 ? onList : shows.slice(0, 1)
}

export interface ListChanges {
  placed: Placement[]
  removed: SavedShow[]
  /** Finished shows moved to another list, which clears their marked episodes. */
  restarted: SavedShow[]
  /** Shows on more than one list. Nothing can be saved until there are none. */
  conflicts: SavedShow[]
}

export function compareLists(known: LibraryText['known'], wanted: Placement[]): ListChanges {
  const before = new Map([...known.values()].flat().map((item) => [item.show.id, item]))
  const after = new Map<number, Placement>()
  const conflicts = new Map<number, SavedShow>()
  for (const placement of wanted) {
    const { show, list, times } = placement
    const earlier = after.get(show.id)
    if (earlier && earlier.list !== list) conflicts.set(show.id, show)
    // Two titles can lead to the same show. Keep the higher count.
    const most = Math.max(earlier?.times ?? 0, times ?? 0) || null
    after.set(show.id, { ...placement, times: list === 'watched' ? most : null })
  }

  const placed: Placement[] = []
  const restarted: SavedShow[] = []
  for (const placement of after.values()) {
    const { show, list, times } = placement
    const was = before.get(show.id)
    if (was?.shelf !== list) placed.push(placement)
    // Deleting the number means the show was seen once.
    else if (was.times !== times) placed.push({ ...placement, times: times ?? 1 })
    if (was?.shelf === 'watched' && list !== 'watched') restarted.push(show)
  }
  const removed = [...before.values()]
    .filter(({ show, shelf }) => shelf !== 'want' && !after.has(show.id))
    .map(({ show }) => show)
  return { placed, removed, restarted, conflicts: [...conflicts.values()] }
}

export const names = (shows: SavedShow[]) => shows.map((show) => show.name).join(', ')

export const conflictMessage = ({ conflicts }: ListChanges) =>
  `On more than one list: ${names(conflicts)}. Keep each show on one list.`
