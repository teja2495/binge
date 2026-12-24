import type { ReactNode } from 'react'
import { cx } from '@/shared/lib/cx'
import type { Show } from '../types'
import { Backdrop } from './Backdrop'
import styles from './Hero.module.css'

interface HeroProps {
  /** Whose artwork fills the screen. */
  show: Pick<Show, 'id' | 'poster'> | undefined
  title: string
  /** Shorter than the screen, so what follows peeks in. */
  short?: boolean
  children: ReactNode
}

const LONG_TITLE = 20

export function Hero({ show, title, short = false, children }: HeroProps) {
  return (
    <section className={cx(styles.hero, short && styles.short)}>
      {show && <Backdrop show={show} />}
      <h1 className={cx(title.length > LONG_TITLE && styles.long)}>{title}</h1>
      {children}
    </section>
  )
}
