/** Raw TVmaze response shapes. Only the API layer may import these. */

export interface ShowDto {
  id: number
  url: string
  name: string
  type: string
  language: string | null
  genres: string[]
  status: string
  runtime: number | null
  averageRuntime: number | null
  premiered: string | null
  ended: string | null
  rating: { average: number | null }
  weight: number
  network: { name: string } | null
  webChannel: { name: string } | null
  image: { medium: string; original: string } | null
  summary: string | null
}

export interface EpisodeDto {
  id: number
  name: string
  season: number
  number: number | null
  type: string
  airdate: string | null
  airstamp: string | null
  runtime: number | null
  image: { medium: string; original: string } | null
  summary: string | null
}

export interface ImageDto {
  type: string | null
  main: boolean
  resolutions: {
    original: { url: string; width: number; height: number }
    medium?: { url: string }
  }
}

export interface SearchResultDto {
  score: number
  show: ShowDto
}

export interface ScheduleItemDto {
  show?: ShowDto
  _embedded?: { show?: ShowDto }
}
