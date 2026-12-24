import { cx } from '@/shared/lib/cx'
import styles from './Poster.module.css'

interface PosterProps {
  src: string | null
  name: string
  /** Set for the one image a page opens on. Everything else loads lazily. */
  priority?: boolean
  className?: string
}

/** Decorative: always place it beside the show's name. */
export function Poster({ src, name, priority = false, className }: PosterProps) {
  if (!src) {
    return (
      <div className={cx(styles.poster, styles.missing, className)} aria-hidden="true">
        {name}
      </div>
    )
  }
  return (
    <img
      className={cx(styles.poster, className)}
      src={src}
      alt=""
      width={210}
      height={295}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
    />
  )
}
