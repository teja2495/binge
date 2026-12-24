import { expect, it } from 'vitest'
import { createEntry, placeOn, setTimesSeen, setWanted, shelfOf, syncEntry } from '@/features/library/model/entry'
import type { Entries, TypedList } from '@/features/library/model/types'
import { makeEpisode, makeShow, NOW } from '@/test/fixtures'
import { compareLists, findKnown, type LibraryText, type Placement, writeLibrary } from './listText'
import { parseTitles } from './titles'

const episodes = [makeEpisode(1), makeEpisode(2)]
const LISTS: TypedList[] = ['watched', 'watching', 'stopped']

function makeEntry(id: number, name: string, list: TypedList, startYear = '2020') {
  const show = makeShow({ id, name, startYear })
  const entry = syncEntry(createEntry(show, NOW - id), show, episodes, NOW)
  return placeOn(entry, list, episodes, NOW - id)!
}

/** What saving the text would do, without looking anything up. */
function read({ known }: LibraryText, text: Record<TypedList, string>) {
  const wanted = LISTS.flatMap((list) =>
    parseTitles(text[list]).flatMap((listed) =>
      findKnown(known, listed, list).map(({ show }): Placement => ({ show, list, times: listed.times })),
    ),
  )
  return compareLists(known, wanted)
}

const entries: Entries = {
  1: setTimesSeen(makeEntry(1, 'Friends', 'watched'), 3),
  2: makeEntry(2, 'Love, Death & Robots', 'watched'),
  3: makeEntry(3, 'The Office', 'watching', '2001'),
  4: makeEntry(4, 'The Office', 'stopped', '2005'),
  5: makeEntry(5, 'Twins', 'stopped'),
  6: makeEntry(6, 'Twins', 'stopped'),
  7: makeEntry(7, '(24)', 'watching'),
  8: setWanted(createEntry(makeShow({ id: 8, name: 'Dark' }), NOW), true)!,
}
const library = writeLibrary(entries)
const nothing = { placed: [], removed: [], restarted: [], conflicts: [] }

it('writes each list as text', () => {
  expect(library.text).toEqual({
    watched: 'Friends (3), "Love, Death & Robots"',
    watching: 'The Office (2001), "(24)"',
    stopped: 'The Office (2005), Twins (2020), Twins (2020)',
  })
})

it('changes nothing when the text is saved as it was', () => {
  expect(read(library, library.text)).toEqual(nothing)
})

it('finds moved, removed, recounted and restarted shows', () => {
  const changes = read(library, {
    watched: 'Friends',
    watching: '"Love, Death & Robots", "(24)", dark',
    stopped: library.text.stopped,
  })
  expect(changes.placed.map(({ show, list, times }) => [show.id, list, times])).toEqual([
    [1, 'watched', 1],
    [2, 'watching', null],
    [8, 'watching', null],
  ])
  expect(changes.removed.map((show) => show.id)).toEqual([3])
  expect(changes.restarted.map((show) => show.id)).toEqual([2])
})

it('reports a show on two lists', () => {
  const { conflicts } = read(library, { ...library.text, stopped: 'Friends' })
  expect(conflicts.map((show) => show.id)).toEqual([1])
})

it('keeps a show on a list without marked episodes', () => {
  expect(shelfOf(entries[3]!)).toBe('watching')
  expect(shelfOf(entries[4]!)).toBe('stopped')
  expect(shelfOf(placeOn(entries[1]!, 'watching', episodes, NOW)!)).toBe('watching')
  expect(placeOn(entries[3]!, 'watched', [], NOW)).toBeNull()
})
