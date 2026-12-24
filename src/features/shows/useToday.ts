import { useQuery } from '@tanstack/react-query'
import { localDateKey } from '@/shared/lib/format'
import { showQueries } from './queries'
import type { Show } from './types'

/** Every show with an episode out today where the viewer lives, most popular first. */
export const airingToday = () =>
  showQueries.airingOn(localDateKey(), new Intl.Locale(navigator.language).region ?? 'US')

const withArtwork = (shows: Show[]) => shows.filter((show) => show.poster && show.type !== 'News')

/** Popular shows out today, for artwork when the person has no shows of their own yet. */
export const useToday = () => useQuery({ ...airingToday(), select: withArtwork })
