import type { ComponentProps } from 'react'
import { Link } from 'react-router'
import { cx } from '@/shared/lib/cx'
import styles from './Button.module.css'

interface ButtonLook {
  variant?: 'primary' | 'secondary' | 'quiet'
  size?: 'regular' | 'small'
}

type ButtonProps = ButtonLook & ComponentProps<'button'>

export function Button({
  variant = 'secondary',
  size = 'regular',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(styles.button, styles[variant], styles[size], className)}
      {...props}
    />
  )
}

export function ButtonLink({
  variant = 'secondary',
  size = 'regular',
  className,
  ...props
}: ButtonLook & ComponentProps<typeof Link>) {
  return (
    <Link className={cx(styles.button, styles[variant], styles[size], className)} {...props} />
  )
}
