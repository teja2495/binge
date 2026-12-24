import { expect, it } from 'vitest'
import { createEntry, setEpisodesWatched } from '@/features/library/model/entry'
import { makeEpisode, makeShow, NOW } from '@/test/fixtures'
import { mergeLibraries } from './actions'
import { createBackup, parseBackup } from './format'

const poster = 'https://static.tvmaze.com/a.jpg'
const entryWith = (episodeId: number) =>
  setEpisodesWatched(createEntry(makeShow({ poster }), NOW), [makeEpisode(episodeId)], true, NOW)!

it('round-trips an export', () => {
  const backup = createBackup('Sam', { 1: entryWith(1) })
  expect(parseBackup(JSON.stringify(backup))).toEqual(backup)
})

it('rejects files that are not valid exports', () => {
  const backup = createBackup('Sam', { 1: entryWith(1) })
  expect(parseBackup('not json')).toBeNull()
  expect(parseBackup('{"app":"other"}')).toBeNull()
  expect(parseBackup(JSON.stringify({ ...backup, version: 99 }))).toBeNull()
  expect(parseBackup(JSON.stringify({ ...backup, library: { 7: entryWith(1) } }))).toBeNull()
})

it('drops posters hosted anywhere but TVmaze', () => {
  const entry = entryWith(1)
  const backup = createBackup('', { 1: { ...entry, show: { ...entry.show, poster: 'https://x.test/p.gif' } } })
  expect(parseBackup(JSON.stringify(backup))!.library[1]!.show.poster).toBeNull()
})

it('merges libraries without losing episodes', () => {
  const merged = mergeLibraries({ 1: entryWith(1) }, { 1: entryWith(2) })
  expect(Object.keys(merged[1]!.watched)).toEqual(['1', '2'])
})

it('reads version 1 files, which had no times seen, ratings, remembered choices, air dates, or stopped and started shows', () => {
  const backup = createBackup('Sam', { 1: entryWith(1) })
  const old = JSON.parse(JSON.stringify({ ...backup, version: 1 }))
  delete old.library[1].watched[1].times
  delete old.library[1].stopped
  delete old.library[1].rating
  delete old.library[1].started
  delete old.library[1].earlier
  delete old.library[1].unseenSince
  expect(parseBackup(JSON.stringify(old))).toEqual(backup)
})
