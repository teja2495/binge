import { cx } from '@/shared/lib/cx'
import { useLibraryEntry, useLibraryStore } from '../model/store'
import styles from './StarRating.module.css'

const STARS = [1, 2, 3, 4, 5]

/** The person's own rating. Appears once they've watched something of the show. */
export function StarRating({ showId, size = 'regular' }: { showId: number; size?: 'regular' | 'small' }) {
  const entry = useLibraryEntry(showId)
  const setRating = useLibraryStore((state) => state.setRating)
  if (!entry || Object.keys(entry.watched).length === 0) return null
  const { rating, show } = entry

  return (
    <div
      className={cx(styles.stars, size === 'small' && styles.small)}
      role="group"
      aria-label={`Your rating of ${show.name}`}
    >
      {STARS.map((star) => (
        <button
          key={star}
          type="button"
          className={cx(star <= (rating ?? 0) && styles.filled)}
          aria-label={star === rating ? `Remove ${star} star rating` : `${star} out of 5 stars`}
          aria-pressed={star === rating}
          onClick={() => setRating(showId, star === rating ? null : star)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.5 1.2 6.4-5.7-3.1-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" />
          </svg>
        </button>
      ))}
    </div>
  )
}
