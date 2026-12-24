import { cx } from '@/shared/lib/cx'
import { useLibraryEntry } from '../model/store'
import styles from './PosterRating.module.css'
import { StarRating } from './StarRating'

/** The rating in the corner of a card's poster. Hovering the card swaps it for the stars. */
export function PosterRating({ showId }: { showId: number }) {
  const entry = useLibraryEntry(showId)
  if (!entry || Object.keys(entry.watched).length === 0) return null
  const { rating } = entry

  return (
    <>
      {rating !== null && (
        <span className={styles.badge} role="img" aria-label={`Your rating: ${rating} out of 5`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.5 1.2 6.4-5.7-3.1-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" />
          </svg>
          {rating}
        </span>
      )}
      <div className={cx(styles.stars, rating !== null && styles.rated)}>
        <StarRating showId={showId} size="small" />
      </div>
    </>
  )
}
