import type { Episode, Show } from '@/features/shows/types'

export const NOW = Date.parse('2026-06-01T00:00:00Z')

export const makeShow = (overrides: Partial<Show> = {}): Show => ({
  id: 1, name: 'Test show', url: '', type: 'Scripted', genres: ['Drama'], status: 'Running',
  startYear: '2020', endYear: null, channel: 'HBO', rating: 8, popularity: 50, runtime: 45,
  poster: null, posterLarge: null, summary: '', ...overrides,
})

export const makeEpisode = (id: number, overrides: Partial<Episode> = {}): Episode => ({
  id, name: `Episode ${id}`, season: 1, number: id, airdate: '2020-01-01',
  airstamp: '2020-01-01T00:00:00Z', runtime: 60, still: null, summary: '', ...overrides,
})
