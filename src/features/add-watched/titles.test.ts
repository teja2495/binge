import { expect, it } from 'vitest'
import { makeShow } from '@/test/fixtures'
import { parseTitles, rankMatches } from './titles'

it('reads titles, times watched and years', () => {
  expect(parseTitles(' Friends (3), Dark,, 24\nShameless (2011) (2), Lost [x2], M*A*S*H (US)')).toEqual([
    { title: 'Friends', year: null, times: 3 },
    { title: 'Dark', year: null, times: null },
    { title: '24', year: null, times: null },
    { title: 'Shameless', year: '2011', times: 2 },
    { title: 'Lost', year: null, times: 2 },
    { title: 'M*A*S*H (US)', year: null, times: null },
  ])
  expect(parseTitles(' , \n')).toEqual([])
})

it('lists a repeated title once', () => {
  expect(parseTitles('Dark, dark (2)')).toEqual([{ title: 'Dark', year: null, times: 2 }])
})

it('prefers the exact name, then the most popular, unless a year is given', () => {
  const shows = [
    makeShow({ id: 1, name: 'The Office', startYear: '2001', popularity: 96 }),
    makeShow({ id: 2, name: 'The Office', startYear: '2005', popularity: 99 }),
    makeShow({ id: 3, name: 'The Office Movers', popularity: 100 }),
    makeShow({ id: 4, name: 'Office', popularity: 1 }),
  ]
  const ids = (title: string, year: string | null = null) =>
    rankMatches(shows, { title, year, times: null }).map((show) => show.id)
  expect(ids('the office')).toEqual([2, 1, 4, 3])
  expect(ids('Office')).toEqual([4, 2, 1, 3])
  expect(ids('The Office', '2001')[0]).toBe(1)
  expect(ids('Offices')).toEqual([1, 2, 3, 4])
})
