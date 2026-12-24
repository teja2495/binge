import { Button } from '@/shared/ui/Button'
import { ProgressRun } from '@/shared/ui/ProgressRun'
import styles from './AddShows.module.css'

interface SaveProgressProps {
  progress: { label: string; done: number; total: number }
  onCancel: () => void
}

export function SaveProgress({ progress: { label, done, total }, onCancel }: SaveProgressProps) {
  return (
    <div className={styles.panel} role="status">
      <ProgressRun value={done} max={total} label={`${label}, ${done} of ${total}`} />
      <Button onClick={onCancel}>Cancel</Button>
    </div>
  )
}
