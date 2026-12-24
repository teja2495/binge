import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Poster } from './Poster'
import styles from './PosterRow.module.css'

interface PosterRowProps {
  title: string
  /** Undefined while loading, which holds the row's place. */
  shows: { id: number; name: string; poster: string | null }[] | undefined
  /** Sits beside the title, such as a link to the full list. */
  action?: ReactNode
  /** Replaces the row when there are no shows. */
  empty?: ReactNode
}

const PLACEHOLDERS = Array.from({ length: 10 }, (_, index) => index)

export function PosterRow({ title, shows, action, empty }: PosterRowProps) {
  return (
    <section className={styles.section} aria-label={title} aria-busy={!shows}>
      <header>
        <h2>{title}</h2>
        {action}
      </header>
      {shows?.length === 0 && empty ? (
        <p className={styles.empty}>{empty}</p>
      ) : (
        <ul className={styles.row}>
          {shows
            ? shows.map(({ id, name, poster }) => (
                <li key={id}>
                  <Link to={`/shows/${id}`} aria-label={name} title={name}>
                    <Poster src={poster} name={name} />
                  </Link>
                </li>
              ))
            : PLACEHOLDERS.map((index) => <li key={index} className={styles.placeholder} />)}
        </ul>
      )}
    </section>
  )
}
