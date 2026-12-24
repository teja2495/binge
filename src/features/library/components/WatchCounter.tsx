import { cx } from '@/shared/lib/cx'
import { plural } from '@/shared/lib/format'
import { MAX_TIMES } from '../model/entry'
import styles from './WatchCounter.module.css'

interface WatchCounterProps {
  /** What is counted, like "season 2". */
  label: string
  times: number
  size?: 'regular' | 'small'
  onChange: (by: 1 | -1) => void
  /** Runs when the last viewing is taken away. */
  onClear: () => void
}

/**
 * How often a finished show or season was seen. Each step adds or removes the time of
 * every episode it covers.
 */
export function WatchCounter({ label, times, size = 'regular', onChange, onClear }: WatchCounterProps) {
  return (
    <div
      className={cx(styles.counter, size === 'small' && styles.small)}
      role="group"
      aria-label={`Times watched: ${label}`}
    >
      <button
        type="button"
        aria-label={times > 1 ? 'Watched one time less' : 'Mark as not watched'}
        onClick={() => (times > 1 ? onChange(-1) : onClear())}
      >
        −
      </button>
      <output>Watched {plural(times, 'time')}</output>
      <button
        type="button"
        aria-label="Watched one more time"
        disabled={times >= MAX_TIMES}
        onClick={() => onChange(1)}
      >
        +
      </button>
    </div>
  )
}
