import type { ReactNode } from 'react'
import { cx } from '@/shared/lib/cx'
import type { Show } from '../types'
import { Backdrop } from './Backdrop'
import styles from './Hero.module.css'

interface HeroProps {
  /** Whose artwork fills the screen. */
  show: Pick<Show, 'id' | 'poster'> | undefined
  title: string
  /** Short lets what follows peek in. Compact is only as tall as its content. */
  size: 'short' | 'compact'
  /** Stays at the top, away from the rest. */
  top?: ReactNode
  children: ReactNode
}

const LONG_TITLE = 20

export function Hero({ show, title, size, top, children }: HeroProps) {
  return (
    <section className={cx(styles.hero, styles[size])}>
      {show && <Backdrop show={show} />}
      {top && <div className={styles.top}>{top}</div>}
      <h1 className={cx(title.length > LONG_TITLE && styles.long)}>{title}</h1>
      {children}
    </section>
  )
}
