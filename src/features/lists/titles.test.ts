import { expect, it } from 'vitest'
import { makeShow } from '@/test/fixtures'
import { formatTitle, isCertain, parseTitles, rankMatches } from './titles'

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

it('keeps quoted titles whole and writes titles it can read back', () => {
  expect(parseTitles('"Love, Death & Robots" (2), “Murder, She Wrote”, 6" Under\nDark')).toEqual([
    { title: 'Love, Death & Robots', year: null, times: 2 },
    { title: 'Murder, She Wrote', year: null, times: null },
    { title: '6" Under', year: null, times: null },
    { title: 'Dark', year: null, times: null },
  ])
  expect(formatTitle('Dark', null, 1)).toBe('Dark')
  expect(formatTitle('Love, Death & Robots', '2019', 2)).toBe('"Love, Death & Robots" (2019) (2)')
  expect(parseTitles(formatTitle('Shameless (2011)', null, null))[0]?.title).toBe('Shameless (2011)')
})

it('is certain only when one show has the exact name', () => {
  const shows = [makeShow({ id: 1, name: 'Dark', startYear: '2017' }), makeShow({ id: 2, name: 'Dark', startYear: '2020' })]
  const listed = { title: 'dark', year: null, times: null }
  expect(isCertain(shows, listed)).toBe(false)
  expect(isCertain(shows, { ...listed, year: '2017' })).toBe(true)
  expect(isCertain([makeShow({ name: 'Darker' })], listed)).toBe(false)
})
