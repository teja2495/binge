import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { cx } from '@/shared/lib/cx'
import { tintOfImage } from '@/shared/lib/tint'
import { showQueries } from '../queries'
import type { Show } from '../types'
import styles from './Backdrop.module.css'

type BackdropShow = Pick<Show, 'id' | 'poster'>

/** Fills the screen with a show's artwork and turns the page its colour. */
export function Backdrop({ show }: { show: BackdropShow }) {
  useEffect(
    () => () => {
      document.documentElement.style.removeProperty('--tint')
    },
    [],
  )
  return (
    <div className={styles.backdrop} aria-hidden="true">
      <Picture key={show.id} show={show} />
    </div>
  )
}

/**
 * Artwork can be several megabytes, so the small poster stands in for it, blurred,
 * until it arrives. A show without a background keeps the blur, with its poster on top.
 */
function Picture({ show }: { show: BackdropShow }) {
  const { data: artwork, isPending } = useQuery(showQueries.artwork(show.id))
  const [isLoaded, setLoaded] = useState(false)
  const hasFinalTint = useRef(false)
  const src = artwork?.background ?? artwork?.poster ?? (isPending ? null : show.poster)

  function applyTint(image: HTMLImageElement, isFinal: boolean) {
    if (hasFinalTint.current && !isFinal) return
    hasFinalTint.current = isFinal
    const tint = tintOfImage(image)
    if (tint) document.documentElement.style.setProperty('--tint', tint)
  }

  // crossOrigin lets tintOfImage read the pixels.
  return (
    <>
      {show.poster && (
        <img
          className={styles.preview}
          src={show.poster}
          alt=""
          crossOrigin="anonymous"
          onLoad={(event) => applyTint(event.currentTarget, false)}
        />
      )}
      {src && (
        <img
          className={cx(
            styles.artwork,
            !artwork?.background && styles.poster,
            isLoaded && styles.loaded,
          )}
          src={src}
          alt=""
          crossOrigin="anonymous"
          fetchPriority="high"
          decoding="async"
          onLoad={(event) => {
            applyTint(event.currentTarget, true)
            setLoaded(true)
          }}
        />
      )}
    </>
  )
}
