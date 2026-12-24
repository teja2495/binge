import type { Artwork, Episode, Show } from '@/features/shows/types'
import type { EpisodeDto, ImageDto, ShowDto } from './types'

const ENTITIES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
}

/** TVmaze summaries are HTML. The app only ever renders plain text. */
export function htmlToText(html: string | null): string {
  if (!html) return ''
  return html
    .replace(/<\/p>\s*<p>|<br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&([a-z]+);/gi, (match, name: string) => ENTITIES[name.toLowerCase()] ?? match)
    .replace(/\s+/g, ' ')
    .trim()
}

export function toShow(dto: ShowDto): Show {
  return {
    id: dto.id,
    name: dto.name,
    url: dto.url,
    type: dto.type,
    genres: dto.genres,
    status: dto.status,
    startYear: dto.premiered?.slice(0, 4) ?? null,
    endYear: dto.ended?.slice(0, 4) ?? null,
    channel: dto.network?.name ?? dto.webChannel?.name ?? null,
    rating: dto.rating.average,
    popularity: dto.weight,
    runtime: dto.averageRuntime ?? dto.runtime,
    poster: dto.image?.medium ?? null,
    posterLarge: dto.image?.original ?? null,
    summary: htmlToText(dto.summary),
  }
}

export function toEpisode(dto: EpisodeDto): Episode {
  const isRegular = dto.type === 'regular' && dto.number !== null
  return {
    id: dto.id,
    name: dto.name,
    season: dto.season,
    number: isRegular ? dto.number : null,
    airdate: dto.airdate || null,
    airstamp: dto.airstamp || null,
    runtime: dto.runtime,
    still: dto.image?.medium ?? null,
    summary: htmlToText(dto.summary),
  }
}

/** Narrower images look soft across a whole screen, so they're only used as a last resort. */
const SHARP_WIDTH = 1200

export function toArtwork(images: ImageDto[]): Artwork {
  const originals = (type: string) =>
    images.filter((image) => image.type === type).map((image) => image.resolutions.original)
  const backgrounds = originals('background').filter(({ width, height }) => width > height)
  const sharp = backgrounds.filter(({ width }) => width >= SHARP_WIDTH)
  const choices = sharp.length > 0 ? sharp : backgrounds
  const mainPoster = images.find((image) => image.main && image.type === 'poster')?.resolutions
    .original
  return {
    // Some backgrounds have the show's title printed on them, and TVmaze doesn't say
    // which. In the shows checked by hand, the second was clean more often than the first.
    background: (choices[1] ?? choices[0])?.url ?? null,
    poster: (mainPoster ?? originals('poster')[0])?.url ?? null,
  }
}
