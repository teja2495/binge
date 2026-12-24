import { expect, it } from 'vitest'
import { makeEpisode, NOW } from '@/test/fixtures'
import { groupEpisodes, hasAired, nextUnwatched, unwatchedBefore } from './episodes'

const s2e1 = makeEpisode(10, { season: 2, number: 1 })
const episodes = [s2e1, makeEpisode(2), makeEpisode(1), makeEpisode(9, { number: null })]

it('groups seasons in order and separates specials', () => {
  const { seasons, specials } = groupEpisodes(episodes)
  expect(seasons.map((s) => [s.number, s.episodes.map((e) => e.id)])).toEqual([[1, [1, 2]], [2, [10]]])
  expect(specials.map((e) => e.id)).toEqual([9])
})

it('treats undated and future episodes as unaired', () => {
  expect(hasAired({ airdate: null, airstamp: null }, NOW)).toBe(false)
  expect(hasAired({ airdate: '2026-06-02', airstamp: null }, NOW)).toBe(false)
  expect(hasAired({ airdate: '2026-05-31', airstamp: null }, NOW)).toBe(true)
})

it('finds the next episode and the gaps before one', () => {
  expect(nextUnwatched(episodes, { 1: true }, NOW)?.id).toBe(2)
  expect(nextUnwatched(episodes, { 1: true, 2: true, 10: true }, NOW)).toBeNull()
  expect(unwatchedBefore(s2e1, episodes, { 1: true }).map((e) => e.id)).toEqual([2])
})
