import styles from './ProgressRun.module.css'

interface ProgressRunProps {
  value: number
  max: number
  label: string
}

export function ProgressRun({ value, max, label }: ProgressRunProps) {
  return (
    <div className={styles.run}>
      <progress className={styles.bar} value={value} max={max || 1} aria-label={label} />
      <span>{label}</span>
    </div>
  )
}
