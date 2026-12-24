import { useQuery } from '@tanstack/react-query'
import { showQueries } from '@/features/shows/queries'
import { localDateKey } from '@/shared/lib/format'

/** Shows with an episode out today where the viewer lives, most popular first. */
export const useToday = () =>
  useQuery(
    showQueries.popularOn(localDateKey(), new Intl.Locale(navigator.language).region ?? 'US'),
  )
