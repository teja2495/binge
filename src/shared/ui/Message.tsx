import type { ReactNode } from 'react'
import { Button } from './Button'
import styles from './Message.module.css'

interface MessageProps {
  title: string
  children?: ReactNode
}

export function Message({ title, children }: MessageProps) {
  return (
    <div className={styles.message}>
      <h2>{title}</h2>
      {children}
    </div>
  )
}

export function LoadError({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <Message title={`Couldn't load ${what}`}>
      <p>Check your connection, then try again. Anything you've marked is still saved.</p>
      <Button onClick={onRetry}>Try again</Button>
    </Message>
  )
}
