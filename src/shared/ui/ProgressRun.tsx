import styles from './ProgressRun.module.css'

interface ProgressProps {
  value: number
  max: number
  label: string
}

/** The bar alone. Its label is only read aloud. */
export function ProgressBar({ value, max, label }: ProgressProps) {
  return <progress className={styles.bar} value={value} max={max || 1} aria-label={label} />
}

/** The bar with its label below it. */
export function ProgressRun(props: ProgressProps) {
  return (
    <div className={styles.run}>
      <ProgressBar {...props} />
      <span>{props.label}</span>
    </div>
  )
}
