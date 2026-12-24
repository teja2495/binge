import type { Show } from '@/features/shows/types'

export interface ListedTitle {
  title: string
  /** Picks between shows that share a name, as in "Shameless (2011)". */
  year: string | null
  /** Null when no number was given. */
  times: number | null
}

const LAST_BRACKET = /\s*[([]\s*([^()[\]]*?)\s*[)\]]\s*$/
const TIMES = /^(?:x\s*)?(\d{1,2})(?:\s*(?:x|times?))?$/i
const YEAR = /^(?:19|20)\d{2}$/

function parseTitle(text: string): ListedTitle {
  let title = text.trim()
  let year: string | null = null
  let times: number | null = null
  for (;;) {
    const bracket = LAST_BRACKET.exec(title)
    const inside = bracket?.[1] ?? ''
    const count = TIMES.exec(inside)
    if (bracket && times === null && count) times = Math.max(1, Number(count[1]))
    else if (bracket && year === null && YEAR.test(inside)) year = inside
    else return { title, year, times }
    title = title.slice(0, bracket.index).trim()
  }
}

/** Reads "Friends (3), Dark, Shameless (2011) (2)". New lines separate shows too. */
export function parseTitles(text: string): ListedTitle[] {
  const byName = new Map<string, ListedTitle>()
  for (const item of text.split(/[,\n]/).map(parseTitle)) {
    if (!item.title) continue
    const key = `${item.title.toLowerCase()}|${item.year}`
    const earlier = byName.get(key)
    if (!earlier) byName.set(key, item)
    else if (item.times !== null) earlier.times = Math.max(earlier.times ?? 1, item.times)
  }
  return [...byName.values()]
}

const simplify = (name: string) =>
  name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’.]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()

const withoutArticle = (name: string) => name.replace(/^the /, '')

/** 2 for the same name, 1 if only a leading "The" differs, otherwise 0. */
function nameMatch(show: Show, title: string): number {
  const a = simplify(show.name)
  const b = simplify(title)
  if (a === b) return 2
  return withoutArticle(a) === withoutArticle(b) ? 1 : 0
}

/**
 * Puts the likeliest show first. TVmaze's own order is kept for loose matches, but
 * among shows with the same name the most popular one is nearly always meant.
 */
export function rankMatches(shows: Show[], { title, year }: ListedTitle): Show[] {
  const yearMatch = (show: Show) => Number(year !== null && show.startYear === year)
  return [...shows].sort((a, b) => {
    const match = nameMatch(a, title)
    return (
      yearMatch(b) - yearMatch(a) ||
      nameMatch(b, title) - match ||
      (match > 0 ? b.popularity - a.popularity : 0)
    )
  })
}
