import type { Episode } from './types'

export interface Season {
  number: number
  episodes: Episode[]
}

export const isSpecial = (episode: Pick<Episode, 'number'>) => episode.number === null

type AirDates = Pick<Episode, 'airdate' | 'airstamp'>

/** In epoch milliseconds. NaN without any date. */
export const airedAt = ({ airstamp, airdate }: AirDates) => Date.parse(airstamp ?? airdate ?? '')

/** Episodes without any date count as unaired. */
export const hasAired = (episode: AirDates, now = Date.now()) => airedAt(episode) <= now

export const airedRegular = (episodes: Episode[], now = Date.now()) =>
  episodes.filter((episode) => !isSpecial(episode) && hasAired(episode, now))

export function groupEpisodes(episodes: Episode[]): { seasons: Season[]; specials: Episode[] } {
  const seasons = new Map<number, Episode[]>()
  const specials: Episode[] = []
  for (const episode of episodes) {
    if (isSpecial(episode)) {
      specials.push(episode)
      continue
    }
    const season = seasons.get(episode.season)
    if (season) season.push(episode)
    else seasons.set(episode.season, [episode])
  }
  return {
    seasons: [...seasons]
      .sort(([a], [b]) => a - b)
      .map(([number, list]) => ({
        number,
        episodes: list.sort((a, b) => a.number! - b.number!),
      })),
    specials,
  }
}

const inOrder = (a: Episode, b: Episode) => a.season - b.season || a.number! - b.number!

export function nextUnwatched(
  episodes: Episode[],
  watched: Record<string, unknown>,
  now = Date.now(),
): Episode | null {
  return (
    airedRegular(episodes, now)
      .filter((episode) => !(episode.id in watched))
      .sort(inOrder)[0] ?? null
  )
}

/** Aired, unwatched regular episodes that come before `target`. */
export function unwatchedBefore(
  target: Episode,
  episodes: Episode[],
  watched: Record<string, unknown>,
): Episode[] {
  if (isSpecial(target)) return []
  return airedRegular(episodes).filter(
    (episode) => inOrder(episode, target) < 0 && !(episode.id in watched),
  )
}
