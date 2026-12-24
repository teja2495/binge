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

/** A title in quotes with any brackets after it, or everything up to the next separator. */
const ITEM = /\s*(?:["“”]([^"“”\n]+)["“”]((?:\s*[([][^()[\]\n]*[)\]])*)[^\S\n]*(?=[,\n]|$)|([^,\n]+))/g

function parseItem([, quoted, brackets, plain]: RegExpMatchArray): ListedTitle {
  if (quoted === undefined) return parseTitle(plain ?? '')
  const { title, year, times } = parseTitle(brackets ?? '')
  return { title: `${quoted.trim()} ${title}`.trim(), year, times }
}

/** The same for two titles that ask for the same show. */
export const titleKey = ({ title, year }: ListedTitle) => `${title.toLowerCase()}|${year}`

/**
 * Reads "Friends (3), Dark, Shameless (2011) (2)". New lines separate shows too.
 * Quotes keep a title with a comma whole: "Love, Death & Robots".
 */
export function parseTitles(text: string): ListedTitle[] {
  const byName = new Map<string, ListedTitle>()
  for (const item of [...text.matchAll(ITEM)].map(parseItem)) {
    if (!item.title) continue
    const key = titleKey(item)
    const earlier = byName.get(key)
    if (!earlier) byName.set(key, item)
    else if (item.times !== null) earlier.times = Math.max(earlier.times ?? 1, item.times)
  }
  return [...byName.values()]
}

/** Writes a title so that `parseTitles` reads the same one back. */
export function formatTitle(name: string, year: string | null, times: number | null): string {
  const title = name.replace(/["“”]/g, "'").replace(/\s+/g, ' ').trim()
  const [read] = parseTitles(title)
  const isPlain = read?.title === title && read.year === null && read.times === null
  return [
    isPlain ? title : `"${title}"`,
    year && `(${year})`,
    times !== null && times > 1 && `(${Math.min(times, 99)})`,
  ]
    .filter(Boolean)
    .join(' ')
}

/** For comparing names without regard to case, accents or punctuation. */
export const simplify = (name: string) =>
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

/** True when only one of the matches can be meant, so there is nothing to ask. */
export function isCertain(matches: Show[], listed: ListedTitle): boolean {
  const exact = matches.filter(
    (show) =>
      nameMatch(show, listed.title) === 2 &&
      (listed.year === null || show.startYear === listed.year),
  )
  return exact.length === 1
}
