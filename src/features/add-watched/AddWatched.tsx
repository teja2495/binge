import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { type AddedShow, useLibraryStore } from '@/features/library/model/store'
import { airedRegular } from '@/features/shows/episodes'
import { showQueries } from '@/features/shows/queries'
import type { Show } from '@/features/shows/types'
import { formatYears, plural } from '@/shared/lib/format'
import { mapPool } from '@/shared/lib/mapPool'
import { Button } from '@/shared/ui/Button'
import { Poster } from '@/shared/ui/Poster'
import { ProgressRun } from '@/shared/ui/ProgressRun'
import { showToast } from '@/shared/ui/toastStore'
import styles from './AddWatched.module.css'
import { type ListedTitle, parseTitles, rankMatches } from './titles'

/** Keeps the queue short, so cancelling stops the requests and other pages aren't held up. */
const MAX_AT_ONCE = 6

interface Pick {
  listed: ListedTitle
  /** Likeliest first. Empty when TVmaze knows no such show. */
  matches: Show[]
  chosen: Show | undefined
}

interface AddWatchedProps {
  /** Runs once the shows are saved. */
  onDone: () => void
  onSkip: () => void
  skipLabel: string
}

/** Turns a typed list of shows into watched ones: write, check the matches, save. */
export function AddWatched({ onDone, onSkip, skipLabel }: AddWatchedProps) {
  const queryClient = useQueryClient()
  const [text, setText] = useState('')
  const [picks, setPicks] = useState<Pick[] | null>(null)
  const [progress, setProgress] = useState<{ label: string; done: number; total: number } | null>(
    null,
  )

  // Results are ignored once the run they belong to was cancelled or the page closed.
  const run = useRef(0)
  useEffect(() => () => void run.current++, [])

  /** Loads something for every item. Returns null when cancelled or when a request fails. */
  async function loadAll<T, R>(label: string, items: T[], load: (item: T) => Promise<R>) {
    const id = ++run.current
    setProgress({ label, done: 0, total: items.length })
    try {
      const results = await mapPool(
        items,
        MAX_AT_ONCE,
        async (item) => {
          const result = await load(item)
          if (run.current === id) {
            setProgress((current) => current && { ...current, done: current.done + 1 })
          }
          return result
        },
        () => run.current !== id,
      )
      return run.current === id ? results : null
    } catch {
      // What did load is cached, so trying again picks up from there.
      if (run.current === id) {
        showToast("Couldn't reach TVmaze. Check your connection and try again.")
      }
      return null
    } finally {
      if (run.current === id) setProgress(null)
    }
  }

  function cancel() {
    run.current++
    setProgress(null)
  }

  async function findShows() {
    const titles = parseTitles(text)
    if (titles.length === 0) return onSkip()
    const found = await loadAll('Finding your shows', titles, async (listed) => {
      const shows = await queryClient.fetchQuery(showQueries.search(listed.title))
      const matches = rankMatches(shows, listed)
      return { listed, matches, chosen: matches[0] }
    })
    if (found) setPicks(found)
  }

  async function save(chosen: Map<number, { show: Show; times: number | null }>) {
    const loaded = await loadAll(
      'Adding up your watch time',
      [...chosen.values()],
      async ({ show, times }): Promise<AddedShow> => {
        const allEpisodes = await queryClient.fetchQuery(showQueries.episodes(show.id))
        return { show, times, allEpisodes, episodes: airedRegular(allEpisodes) }
      },
    )
    if (!loaded) return

    const added = loaded.filter((item) => item.episodes.length > 0)
    const unaired = loaded.filter((item) => item.episodes.length === 0)
    const note = unaired.length
      ? `No aired episodes listed for ${unaired.map((item) => item.show.name).join(', ')}`
      : ''
    if (added.length === 0) return showToast(note)

    const { entries, addWatched, replaceAll } = useLibraryStore.getState()
    addWatched(added)
    showToast([`Added ${plural(added.length, 'show')} to Finished Watching`, note].filter(Boolean).join('. '), {
      label: 'Undo',
      run: () => replaceAll(entries),
    })
    onDone()
  }

  if (progress) {
    return (
      <div className={styles.panel} role="status">
        <ProgressRun
          value={progress.done}
          max={progress.total}
          label={`${progress.label}, ${progress.done} of ${progress.total}`}
        />
        <Button onClick={cancel}>Cancel</Button>
      </div>
    )
  }

  if (picks) {
    // Two titles can lead to the same show. Keep one, with the higher count.
    const chosen = new Map<number, { show: Show; times: number | null }>()
    for (const { chosen: show, listed } of picks) {
      if (!show) continue
      const earlier = chosen.get(show.id)?.times ?? null
      const times =
        earlier !== null && listed.times !== null
          ? Math.max(earlier, listed.times)
          : (listed.times ?? earlier)
      chosen.set(show.id, { show, times })
    }
    const update = (target: Pick, show: Show | undefined) =>
      setPicks(picks.map((pick) => (pick === target ? { ...pick, chosen: show } : pick)))

    return (
      <div className={styles.panel}>
        <h2>Are these the right shows?</h2>
        <ul className={styles.picks}>
          {picks.map((pick) => (
            <PickRow
              key={`${pick.listed.title}|${pick.listed.year}`}
              pick={pick}
              onChange={(show) => update(pick, show)}
            />
          ))}
        </ul>
        <div className={styles.actions}>
          <Button variant="primary" disabled={chosen.size === 0} onClick={() => void save(chosen)}>
            Add {plural(chosen.size, 'show')}
          </Button>
          <Button onClick={() => setPicks(null)}>Edit list</Button>
        </div>
      </div>
    )
  }

  return (
    <form
      className={styles.panel}
      onSubmit={(event) => {
        event.preventDefault()
        void findShows()
      }}
    >
      <label htmlFor="watched-titles" className={styles.intro}>
        List every TV show you've watched, separated by commas. Seen one more than once? Add the
        number of times in brackets.
      </label>
      <textarea
        id="watched-titles"
        className={styles.titles}
        rows={5}
        placeholder="Friends (3), Breaking Bad (2), Dark"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className={styles.actions}>
        <Button type="submit" variant="primary" disabled={!text.trim()}>
          Continue
        </Button>
        <Button onClick={onSkip}>{skipLabel}</Button>
      </div>
    </form>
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
