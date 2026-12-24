import { queryOptions } from '@tanstack/react-query'
import { fetchArtwork, fetchEpisodes, fetchPopularOnDate, fetchShow, searchShows } from '@/api/tvmaze/endpoints'

const HOUR = 60 * 60 * 1000

export const showQueries = {
  search: (query: string) =>
    queryOptions({
      queryKey: ['shows', 'search', query.toLowerCase()],
      queryFn: ({ signal }) => searchShows(query, signal),
      enabled: query.length > 0,
      staleTime: HOUR,
    }),
  detail: (id: number) =>
    queryOptions({
      queryKey: ['shows', id, 'detail'],
      queryFn: ({ signal }) => fetchShow(id, signal),
      staleTime: HOUR,
    }),
  episodes: (id: number) =>
    queryOptions({
      queryKey: ['shows', id, 'episodes'],
      queryFn: ({ signal }) => fetchEpisodes(id, signal),
      staleTime: HOUR,
    }),
  artwork: (id: number) =>
    queryOptions({
      queryKey: ['shows', id, 'artwork'],
      queryFn: ({ signal }) => fetchArtwork(id, signal),
      staleTime: 24 * HOUR,
    }),
  popularOn: (date: string, country: string) =>
    queryOptions({
      queryKey: ['shows', 'schedule', date, country],
      queryFn: ({ signal }) => fetchPopularOnDate(date, country, signal),
      staleTime: HOUR,
    }),
}
