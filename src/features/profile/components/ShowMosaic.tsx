import { useQuery } from '@tanstack/react-query'
import { type CSSProperties, useMemo, useState } from 'react'
import { Link } from 'react-router'
import type { SavedShow } from '@/features/library/model/types'
import { showQueries } from '@/features/shows/queries'
import { cx } from '@/shared/lib/cx'
import { formatMinutes, plural } from '@/shared/lib/format'
import type { ShowTime } from '../stats'
import { treemap } from '../treemap'
import styles from './ShowMosaic.module.css'

const MAX_TILES = 14
/** Smaller shares than this are too small to read, so they're added together. */
const MIN_SHARE = 0.015
/** Backgrounds are big downloads. Only tiles large enough to need one get one. */
const WITH_BACKGROUND = 5

/** In tiles narrower than this (width / height), a landscape picture loses its subject. */
const NARROW = 0.55

/* These match the aspect ratios in the stylesheet. */
const WIDE = 16 / 9
const TALL = 3 / 4

interface MosaicItem {
  /** Null for the combined remainder. */
  show: SavedShow | null
  name: string
  minutes: number
}

function toItems(shows: ShowTime[]): MosaicItem[] {
  const total = shows.reduce((sum, item) => sum + item.minutes, 0)
  const isShown = (item: ShowTime, index: number) =>
    index < MAX_TILES && item.minutes / total >= MIN_SHARE
  const others = shows.filter((item, index) => !isShown(item, index))
  const items: MosaicItem[] = shows
    .filter(isShown)
    .map(({ show, minutes }) => ({ show, name: show.name, minutes }))
  if (others.length > 0) {
    items.push({
      show: null,
      name: plural(others.length, 'other show'),
      minutes: others.reduce((sum, item) => sum + item.minutes, 0),
    })
  }
  return items.sort((a, b) => b.minutes - a.minutes)
}

/** A wall of artwork where each show's area is its share of the watch time. */
export function ShowMosaic({ shows }: { shows: ShowTime[] }) {
  const tiles = useMemo(() => {
    const items = toItems(shows)
    const wide = treemap(items, (item) => item.minutes, WIDE)
    const tall = treemap(items, (item) => item.minutes, TALL)
    return wide.map((tile, index) => ({ item: tile.item, wide: tile, tall: tall[index]! }))
  }, [shows])
  if (tiles.length === 0) return null

  return (
    <section className={styles.section} aria-labelledby="mosaic">
      <h2 id="mosaic">Where the time went</h2>
      <p>The bigger the picture, the longer you spent there.</p>
      <ol className={styles.mosaic}>
        {tiles.map(({ item, wide, tall }, index) => (
          <li
            key={item.show?.id ?? 'others'}
            style={
              {
                '--x': `${wide.x}%`, '--y': `${wide.y}%`,
                '--w': `${wide.width}%`, '--h': `${wide.height}%`,
                '--tall-x': `${tall.x}%`, '--tall-y': `${tall.y}%`,
                '--tall-w': `${tall.width}%`, '--tall-h': `${tall.height}%`,
              } as CSSProperties
            }
          >
            <Tile
              item={item}
              withBackground={index < WITH_BACKGROUND}
              isNarrow={(wide.width * WIDE) / wide.height < NARROW}
            />
          </li>
        ))}
      </ol>
    </section>
  )
}

interface TileProps {
  item: MosaicItem
  withBackground: boolean
  isNarrow: boolean
}

function Tile({ item, withBackground, isNarrow }: TileProps) {
  const { show, name, minutes } = item
  const label = (
    <span className={styles.label}>
      <strong>{name}</strong>
      <span>{formatMinutes(minutes)}</span>
    </span>
  )
  if (!show) return <div className={styles.tile}>{label}</div>
  return (
    <Link to={`/shows/${show.id}`} className={styles.tile} title={`${name}, ${formatMinutes(minutes)}`}>
      {show.poster && <img src={show.poster} alt="" loading="lazy" decoding="async" />}
      {withBackground && <Background showId={show.id} preferPoster={isNarrow} />}
      {label}
    </Link>
  )
}

/** Fades in over the small poster once it has loaded. */
function Background({ showId, preferPoster }: { showId: number; preferPoster: boolean }) {
  const { data } = useQuery(showQueries.artwork(showId))
  const [isLoaded, setLoaded] = useState(false)
  const src = preferPoster
    ? (data?.poster ?? data?.background)
    : (data?.background ?? data?.poster)
  if (!src) return null
  return (
    <img
      className={cx(styles.background, isLoaded && styles.loaded)}
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      onLoad={() => setLoaded(true)}
    />
  )
}
