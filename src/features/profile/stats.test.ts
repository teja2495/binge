import { expect, it } from 'vitest'
import { createEntry, setEpisodesWatched, setWanted, syncEntry } from '@/features/library/model/entry'
import { exactUnits, formatMinutes, splitMinutes } from '@/shared/lib/format'
import { makeEpisode, makeShow, NOW } from '@/test/fixtures'
import { computeStats } from './stats'

it('totals time, episodes, shelves and genres', () => {
  const show = makeShow({ genres: ['Drama', 'Comedy'] })
  const episodes = [makeEpisode(1), makeEpisode(2, { runtime: 30 }), makeEpisode(3, { number: null, runtime: 10 })]
  const entry = syncEntry(createEntry(show, NOW), show, episodes, NOW)
  const stats = computeStats({
    1: setEpisodesWatched(entry, episodes, true, NOW)!,
    2: setWanted(createEntry(makeShow({ id: 2 }), NOW), true)!,
  })
  expect(stats).toMatchObject({
    minutes: 100, episodes: 3, seasonsStarted: 1,
    shelves: { want: 1, watching: 0, watched: 1 },
    genres: [{ name: 'Drama', minutes: 100 }, { name: 'Comedy', minutes: 100 }],
  })
})

it('formats durations', () => {
  expect(splitMinutes(1440 + 125)).toEqual({ days: 1, hours: 2, minutes: 5 })
  expect(formatMinutes(1565)).toBe('1d 2h')
  expect(formatMinutes(0)).toBe('0m')
  expect(exactUnits(102 * 1440 + 653)).toEqual([[3, 'month'], [12, 'day'], [10, 'hour'], [53, 'minute']])
  expect(exactUnits(0)).toEqual([[0, 'minute']])
  expect(exactUnits(400 * 1440 + 653)).toEqual([[1, 'year'], [1, 'month'], [5, 'day'], [10, 'hour'], [53, 'minute']])
})
