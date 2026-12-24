export interface Show {
  id: number
  name: string
  url: string
  type: string
  genres: string[]
  status: string
  startYear: string | null
  endYear: string | null
  channel: string | null
  rating: number | null
  /** TVmaze weight, 0 to 100. */
  popularity: number
  /** Typical episode length in minutes. */
  runtime: number | null
  poster: string | null
  posterLarge: string | null
  summary: string
}

export interface Episode {
  id: number
  name: string
  season: number
  /** Null for specials, which sit outside the season's numbering. */
  number: number | null
  airdate: string | null
  airstamp: string | null
  runtime: number | null
  /** A frame from the episode. */
  still: string | null
  summary: string
}

/** Full-size images. The API has no smaller backgrounds, so load them sparingly. */
export interface Artwork {
  background: string | null
  poster: string | null
}
