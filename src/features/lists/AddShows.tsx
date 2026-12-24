import { shelfOf } from '@/features/library/model/entry'
import { useLibraryStore } from '@/features/library/model/store'
import type { Shelf, TypedList } from '@/features/library/model/types'
import type { ListDrafts } from '@/features/profile/profileStore'
import { Hero } from '@/features/shows/components/Hero'
import { useToday } from '@/features/shows/useToday'
import { plural } from '@/shared/lib/format'
import { Button } from '@/shared/ui/Button'
import { showToast } from '@/shared/ui/toastStore'
import styles from './AddShows.module.css'
import { compareLists, names, type Placement } from './listText'
import type { Pick } from './PickList'
import { SaveProgress } from './SaveProgress'
import { parseTitles } from './titles'
import { useListSaver } from './useListSaver'

const LISTS: Record<Shelf, { title: string; intro: string; placeholder: string }> = {
  watched: {
    title: 'What have you watched?',
    intro:
      "List TV shows you've watched, separated by commas. Seen one more than once? Add the number of times in brackets.",
    placeholder: 'Friends (3), Breaking Bad (2), Dark',
  },
  watching: {
    title: 'What are you watching now?',
    intro:
      "List the shows you're in the middle of, separated by commas. You can mark the episodes you've seen later.",
    placeholder: 'Severance, The Bear, Slow Horses',
  },
  stopped: {
    title: 'What did you stop watching?',
    intro: 'List the shows you gave up on part way, separated by commas.',
    placeholder: 'Lost, The Walking Dead, Westworld',
  },
  want: {
    title: 'What do you want to watch?',
    intro: 'List the shows you want to watch later, separated by commas. They go on your Watchlist.',
    placeholder: 'Succession, Mindhunter, The Wire',
  },
}

type ListedPick = Pick & { list: Shelf }

interface AddShowsProps {
  /** One step for each list. */
  lists: Shelf[]
  step: number
  onStep: (step: number) => void
  drafts: ListDrafts
  onDrafts: (drafts: ListDrafts) => void
  /** Runs once the shows are saved, or right away when no titles were typed. */
  onDone: () => void
  skipLabel: string
  /** Without this, skipping a list goes on to the next one. */
  onSkip?: () => void
}

/**
 * Adds typed lists of shows: write every list, then find and save the shows. Nothing is
 * requested until the last list is written, so the steps never wait on each other.
 */
export function AddShows(props: AddShowsProps) {
  const { lists, step, onStep, drafts, onDrafts, onDone, skipLabel, onSkip } = props
  const { data: today } = useToday()
  const { progress, cancel, findShows, save } = useListSaver(showToast)
  const list = lists[step]!
  const isLast = step === lists.length - 1

  function goTo(next: number) {
    onStep(next)
    window.scrollTo(0, 0)
  }

  async function proceed(texts: ListDrafts) {
    if (!isLast) return goTo(step + 1)
    const titles = lists.flatMap((list) =>
      parseTitles(texts[list]).map((listed) => ({ list, listed })),
    )
    if (titles.length === 0) return onDone()
    const found = await findShows(titles)
    if (found) await add(found)
  }

  /** Saves the likeliest show for each title. Any wrong guess can be fixed in Edit lists. */
  async function add(found: ListedPick[]) {
    // A show on more than one list goes on the first of them. The Watchlist is separate,
    // since it can also hold shows that have been started.
    const listOf = new Map<number, TypedList>()
    const typed: Placement[] = []
    const wanted = new Map<number, Placement['show']>()
    for (const { chosen, list, listed } of found) {
      if (!chosen) continue
      if (list === 'want') {
        wanted.set(chosen.id, chosen)
        continue
      }
      if (!listOf.has(chosen.id)) listOf.set(chosen.id, list)
      if (listOf.get(chosen.id) === list) typed.push({ show: chosen, list, times: listed.times })
    }
    // Compared to nothing, so every show is placed, once.
    const { placed } = compareLists(new Map(), typed)

    // Listing a finished show elsewhere would clear its episodes, so it stays where it is.
    const { entries } = useLibraryStore.getState()
    const isFinished = ({ show, list }: Placement) => {
      const entry = entries[show.id]
      return list !== 'watched' && entry !== undefined && shelfOf(entry) === 'watched'
    }
    const finished = placed.filter(isFinished)
    const saved = await save(
      placed.filter((placement) => !isFinished(placement)),
      [],
      [...wanted.values()],
    )
    if (!saved) return

    const unknown = found.filter(({ chosen }) => !chosen).map(({ listed }) => listed.title)
    const notes = [
      saved.added > 0 && `Added ${plural(saved.added, 'show')}`,
      unknown.length > 0 && `Couldn't find shows for these items: ${unknown.join(', ')}`,
      saved.note,
      finished.length > 0 &&
        `Already in Finished Watching: ${names(finished.map(({ show }) => show))}`,
    ]
    showToast(
      notes.filter(Boolean).join('. '),
      saved.added > 0 ? saved.undo : undefined,
      unknown.length > 0,
    )
    if (saved.added + finished.length > 0) onDone()
  }

  function skip() {
    if (onSkip) return onSkip()
    const texts = { ...drafts, [list]: '' }
    onDrafts(texts)
    void proceed(texts)
  }

  if (progress) {
    return (
      <Hero show={today?.[0]} title="Setting up your lists" size="compact">
        <SaveProgress progress={progress} onCancel={cancel} />
      </Hero>
    )
  }

  const { title, intro, placeholder } = LISTS[list]
  return (
    <Hero show={today?.[0]} title={title} size="compact">
      {lists.length > 1 && (
        <div className={styles.step}>
          {step > 0 && (
            <Button size="small" onClick={() => goTo(step - 1)}>
              <span aria-hidden="true">←</span> Back
            </Button>
          )}
          <p>
            Step {step + 1} of {lists.length}
          </p>
        </div>
      )}
      <form
        className={styles.panel}
        onSubmit={(event) => {
          event.preventDefault()
          void proceed(drafts)
        }}
      >
        <label htmlFor="typed-titles" className={styles.intro}>
          {intro}
        </label>
        <textarea
          // A new field for each list, so the browser's own undo never mixes them.
          key={list}
          id="typed-titles"
          className={styles.titles}
          placeholder={placeholder}
          value={drafts[list]}
          onChange={(event) => onDrafts({ ...drafts, [list]: event.target.value })}
        />
        <div className={styles.actions}>
          <Button type="submit" variant="primary" disabled={!drafts[list].trim()}>
            {isLast ? 'Done' : 'Continue'}
          </Button>
          <Button onClick={skip}>{skipLabel}</Button>
        </div>
      </form>
    </Hero>
  )
}
