import type { Artwork, Episode, Show } from '@/features/shows/types'
import { getJson } from './client'
import { toArtwork, toEpisode, toShow } from './mappers'
import type { EpisodeDto, ImageDto, ScheduleItemDto, SearchResultDto, ShowDto } from './types'

export async function searchShows(query: string, signal?: AbortSignal): Promise<Show[]> {
  const results = await getJson<SearchResultDto[]>(
    `/search/shows?q=${encodeURIComponent(query)}`,
    signal,
  )
  return results.map((result) => toShow(result.show))
}

export async function fetchShow(id: number, signal?: AbortSignal): Promise<Show> {
  return toShow(await getJson<ShowDto>(`/shows/${id}`, signal))
}

export async function fetchEpisodes(showId: number, signal?: AbortSignal): Promise<Episode[]> {
  const episodes = await getJson<EpisodeDto[]>(`/shows/${showId}/episodes?specials=1`, signal)
  return episodes.map(toEpisode)
}

export async function fetchArtwork(showId: number, signal?: AbortSignal): Promise<Artwork> {
  return toArtwork(await getJson<ImageDto[]>(`/shows/${showId}/images`, signal))
}

/** The most popular shows with an episode on TV or streaming on `date` (YYYY-MM-DD). */
export async function fetchPopularOnDate(
  date: string,
  country: string,
  signal?: AbortSignal,
): Promise<Show[]> {
  const schedules = await Promise.allSettled([
    getJson<ScheduleItemDto[]>(`/schedule?country=${country}&date=${date}`, signal),
    getJson<ScheduleItemDto[]>(`/schedule/web?date=${date}`, signal),
  ])
  const loaded = schedules.filter((result) => result.status === 'fulfilled')
  const failure = schedules.find((result) => result.status === 'rejected')
  if (loaded.length === 0 && failure) throw failure.reason

  const byId = new Map<number, Show>()
  for (const item of loaded.flatMap((result) => result.value)) {
    const dto = item.show ?? item._embedded?.show
    if (dto?.image && dto.type !== 'News') byId.set(dto.id, toShow(dto))
  }
  return [...byId.values()].sort((a, b) => b.popularity - a.popularity)
}
