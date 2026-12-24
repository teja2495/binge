import { describe, expect, it } from 'vitest'
import { makeEpisode, makeShow, NOW } from '@/test/fixtures'
import {
  createEntry, mergeEntries, minutesOf, progressOf, setEpisodesWatched, setTimesSeen,
  setWanted, shelfOf, syncEntry, timesSeen,
} from './entry'

const show = makeShow()
const episodes = [
  makeEpisode(1),
  makeEpisode(2),
  makeEpisode(3, { airstamp: '2030-01-01T00:00:00Z' }),
  makeEpisode(4, { number: null }),
]
const fresh = () => syncEntry(createEntry(show, NOW), show, episodes, NOW)
const watch = (ids: number[], entry = fresh()) =>
  setEpisodesWatched(entry, episodes.filter((e) => ids.includes(e.id)), true, NOW)!

describe('shelves', () => {
  it('moves from want to watching to watched as episodes are marked', () => {
    expect(shelfOf(setWanted(fresh(), true)!)).toBe('want')
    expect(shelfOf(watch([1]))).toBe('watching')
    expect(shelfOf(watch([1, 2]))).toBe('watched')
  })

  it('ignores unaired episodes and specials when measuring progress', () => {
    expect(progressOf(watch([1, 4]))).toEqual({ watched: 1, aired: 2 })
  })

  it('goes back to watching when a new episode airs', () => {
    const later = Date.parse('2031-01-01T00:00:00Z')
    expect(shelfOf(syncEntry(watch([1, 2]), show, episodes, later))).toBe('watching')
  })
})

describe('marking episodes', () => {
  it('drops an unwanted entry once nothing is watched, and keeps a wanted one', () => {
    expect(setEpisodesWatched(watch([1]), episodes, false, NOW)).toBeNull()
    const wanted = watch([1], setWanted(fresh(), true)!)
    expect(shelfOf(setEpisodesWatched(wanted, episodes, false, NOW)!)).toBe('want')
  })

  it('falls back to the show runtime and keeps the first watch time', () => {
    const noRuntime = makeEpisode(1, { runtime: null })
    const once = setEpisodesWatched(fresh(), [noRuntime], true, NOW)!
    expect(once.watched[1]).toMatchObject({ minutes: 45, at: NOW })
    expect(setEpisodesWatched(once, [noRuntime], true, NOW + 5)!.watched[1]!.at).toBe(NOW)
  })
})

it('merging keeps watched episodes from both sides', () => {
  const merged = mergeEntries(watch([1]), setWanted(watch([2]), true)!)
  expect(Object.keys(merged.watched)).toEqual(['1', '2'])
  expect(merged.wanted).toBe(true)
})

it('counts rewatches in the time, but not for episodes marked later', () => {
  const twice = setTimesSeen(watch([1]), 2)
  expect(minutesOf(twice)).toBe(120)
  const more = watch([1, 2], twice)
  expect(minutesOf(more)).toBe(180)
  expect(timesSeen(more)).toBe(2)
  expect(timesSeen(mergeEntries(watch([1]), twice))).toBe(2)
})

it('stops a show part way, and picks it up again with the next episode', () => {
  const stopped = { ...watch([1]), stopped: true }
  expect(shelfOf(stopped)).toBe('stopped')
  expect(shelfOf(setEpisodesWatched(stopped, [episodes[3]!], false, NOW)!)).toBe('stopped')
  const finished = watch([2], stopped)
  expect(shelfOf(finished)).toBe('watched')
  expect(finished.stopped).toBe(false)
})

it('merging keeps the rating and the state of the started copy', () => {
  const theirs = { ...watch([1]), stopped: true, rating: 4 }
  const merged = mergeEntries(setWanted(fresh(), true)!, theirs)
  expect(merged).toMatchObject({ stopped: true, rating: 4 })
  expect(mergeEntries({ ...watch([1]), rating: 2 }, theirs)).toMatchObject({ stopped: false, rating: 2 })
})
