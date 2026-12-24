import type { Show } from '@/features/shows/types'
import { formatYears } from '@/shared/lib/format'
import { Poster } from '@/shared/ui/Poster'
import styles from './AddShows.module.css'
import type { ListedTitle } from './titles'

export interface Pick {
  listed: ListedTitle
  /** Likeliest first. Empty when TVmaze knows no such show. */
  matches: Show[]
  chosen: Show | undefined
}

interface PickListProps<P extends Pick> {
  picks: P[]
  onChange: (picks: P[]) => void
}

/** Shows which show each typed title led to, and lets the person pick another. */
export function PickList<P extends Pick>({ picks, onChange }: PickListProps<P>) {
  return (
    <ul className={styles.picks}>
      {picks.map((pick, index) => (
        <PickRow
          key={index}
          pick={pick}
          onChange={(chosen) =>
            onChange(picks.map((other) => (other === pick ? { ...other, chosen } : other)))
          }
        />
      ))}
    </ul>
  )
}

const describe = (show: Show) =>
  [show.name, formatYears(show.startYear, show.endYear, show.status), show.channel]
    .filter(Boolean)
    .join(', ')

function PickRow({ pick, onChange }: { pick: Pick; onChange: (show: Show | undefined) => void }) {
  const { listed, matches, chosen } = pick
  return (
    <li>
      <Poster src={chosen?.poster ?? null} name="" />
      <div>
        <strong>{listed.title}</strong>
        {listed.times !== null && listed.times > 1 && <span> seen {listed.times} times</span>}
        {matches.length > 0 ? (
          <select
            aria-label={`Show for ${listed.title}`}
            value={chosen?.id ?? ''}
            onChange={(event) =>
              onChange(matches.find((show) => String(show.id) === event.target.value))
            }
          >
            {matches.map((show) => (
              <option key={show.id} value={show.id}>
                {describe(show)}
              </option>
            ))}
            <option value="">Leave this one out</option>
          </select>
        ) : (
          <p>No match. Edit the list to check the spelling.</p>
        )}
      </div>
    </li>
  )
}
