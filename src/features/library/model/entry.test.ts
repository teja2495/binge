import { describe, expect, it } from 'vitest'
import { makeEpisode, makeShow, NOW } from '@/test/fixtures'
import {
  changeTimesSeen, clearProgress, createEntry, groupByShelf, hasNewEpisode, mergeEntries, minutesOf, progressOf, setEpisodesWatched, setTimesSeen,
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

describe('new episodes', () => {
  const later = Date.parse('2031-01-01T00:00:00Z')
  const returned = syncEntry(watch([1, 2]), show, episodes, later)

  it('labels a finished show once another episode airs, until it is watched', () => {
    expect(hasNewEpisode(watch([1, 2]))).toBe(false)
    expect(hasNewEpisode(returned)).toBe(true)
    const caughtUp = setEpisodesWatched(returned, [episodes[2]!], true, later)!
    expect(hasNewEpisode(caughtUp)).toBe(false)
    // Unmarking it by hand makes it new again.
    expect(hasNewEpisode(setEpisodesWatched(caughtUp, [episodes[2]!], false, later)!)).toBe(true)
  })

  it('leaves out shows that were not caught up, stopped or never begun', () => {
    expect(hasNewEpisode(syncEntry(watch([1]), show, episodes, later))).toBe(false)
    expect(hasNewEpisode({ ...returned, stopped: true })).toBe(false)
    expect(hasNewEpisode(syncEntry({ ...fresh(), started: true }, show, episodes, later))).toBe(false)
  })

  it('puts them first in In Progress', () => {
    const recent = setEpisodesWatched(fresh(), [episodes[0]!], true, later)!
    const { watching } = groupByShelf({ 1: recent, 2: returned })
    expect(watching).toEqual([returned, recent])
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
  expect(timesSeen(mergeEntries(watch([1]), twice))).toBe(2)
})

it('changes the watch time with the count, and never goes below one viewing', () => {
  const mixed = watch([1, 2], setTimesSeen(watch([1]), 2))
  const more = changeTimesSeen(mixed, 1)
  expect([timesSeen(more), minutesOf(more)]).toEqual([2, 300])
  expect(changeTimesSeen(more, -1)).toEqual(mixed)
  const once = watch([1, 2])
  expect(changeTimesSeen(once, -1)).toEqual(once)
})

it('keeps a show on the Watchlist until it is taken off', () => {
  const started = watch([1], setWanted(fresh(), true)!)
  const shelvesWith = (entry: typeof started) => {
    const groups = groupByShelf({ 1: entry })
    return Object.entries(groups).flatMap(([shelf, list]) => (list.length > 0 ? [shelf] : []))
  }
  expect(shelvesWith(started)).toEqual(['want', 'watching'])
  expect(shelvesWith(watch([2], started))).toEqual(['want', 'watched'])
  expect(shelvesWith(setWanted(started, false)!)).toEqual(['watching'])
  expect(shelvesWith(clearProgress(started)!)).toEqual(['want'])
  expect(clearProgress(watch([1]))).toBeNull()
})

it('adds a viewing of some episodes only, and counts what most were seen', () => {
  const all = watch([1, 2, 4])
  const one = changeTimesSeen(all, 1, [1, 99])
  expect([timesSeen(one), minutesOf(one)]).toEqual([1, minutesOf(all) + 60])
  const two = changeTimesSeen(one, 1, [2])
  expect([timesSeen(two), minutesOf(two)]).toEqual([2, minutesOf(all) + 120])
})

it('stops a show part way, and picks it up again with the next episode', () => {
  const stopped = { ...watch([1]), stopped: true }
  expect(shelfOf(stopped)).toBe('stopped')
  expect(shelfOf(setEpisodesWatched(stopped, [episodes[3]!], false, NOW)!)).toBe('stopped')
  const finished = watch([2], stopped)
  expect(shelfOf(finished)).toBe('watched')
  expect(finished.stopped).toBe(false)
})

it('merging keeps the remembered choice about earlier episodes', () => {
  const theirs = { ...watch([1]), earlier: 'mark' as const }
  expect(mergeEntries(watch([2]), theirs).earlier).toBe('mark')
  expect(mergeEntries({ ...watch([2]), earlier: 'leave' }, theirs).earlier).toBe('leave')
})

it('merging keeps the rating and the state of the started copy', () => {
  const theirs = { ...watch([1]), stopped: true, rating: 4 }
  const merged = mergeEntries(setWanted(fresh(), true)!, theirs)
  expect(merged).toMatchObject({ stopped: true, rating: 4 })
  expect(mergeEntries({ ...watch([1]), rating: 2 }, theirs)).toMatchObject({ stopped: false, rating: 2 })
})
