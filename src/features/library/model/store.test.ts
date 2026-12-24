import { expect, it } from 'vitest'
import { makeEpisode, makeShow } from '@/test/fixtures'
import { groupByShelf } from './entry'
import { useLibraryStore } from './store'

it('adds many shows to the Watchlist in order, keeping the progress of started ones', () => {
  const [first, second, started] = [9, 3, 5].map((id) => makeShow({ id, name: `Show ${id}` }))
  const { placeShows, addWanted } = useLibraryStore.getState()
  placeShows([{ show: started!, list: 'stopped', allEpisodes: [makeEpisode(1)], times: null }])
  addWanted([first!, second!, started!])

  const shelves = groupByShelf(useLibraryStore.getState().entries)
  const ids = shelves.want.map((entry) => entry.show.id)
  expect(ids.filter((id) => id !== 5)).toEqual([9, 3])
  expect(ids).toContain(5)
  expect(shelves.stopped.map((entry) => entry.show.id)).toEqual([5])
})
