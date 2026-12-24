import { useEffect, useRef, useState } from 'react'
import { useLibraryStore } from '@/features/library/model/store'
import type { TypedList } from '@/features/library/model/types'
import { Button } from '@/shared/ui/Button'
import { showToast } from '@/shared/ui/toastStore'
import styles from './AddShows.module.css'
import dialogStyles from './EditLists.module.css'
import {
  compareLists,
  conflictMessage,
  findKnown,
  type ListChanges,
  names,
  type Placement,
  writeLibrary,
} from './listText'
import { type Pick, PickList } from './PickList'
import { SaveProgress } from './SaveProgress'
import { isCertain, type ListedTitle, parseTitles } from './titles'
import { useListSaver } from './useListSaver'

const FIELDS: { list: TypedList; label: string }[] = [
  { list: 'watching', label: 'In Progress' },
  { list: 'watched', label: 'Finished Watching' },
  { list: 'stopped', label: 'Stopped Watching' },
]

/** The lists as text in a popup. Render it only while open, so closing discards the edits. */
export function EditLists({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => dialog.current?.showModal(), [])

  return (
    <dialog
      ref={dialog}
      className={dialogStyles.dialog}
      aria-labelledby="edit-lists-title"
      onClose={onClose}
    >
      <Editor onClose={() => dialog.current?.close()} />
    </dialog>
  )
}

type ListedPick = Pick & { list: TypedList }

interface Review {
  /** From titles that are already in the library. */
  known: Placement[]
  picks: ListedPick[]
}

function Editor({ onClose }: { onClose: () => void }) {
  const [original] = useState(() => writeLibrary(useLibraryStore.getState().entries))
  const [text, setText] = useState(original.text)
  const [active, setActive] = useState<TypedList>('watching')
  const [review, setReview] = useState<Review | null>(null)
  const [error, setError] = useState('')
  const { progress, cancel, findShows, save } = useListSaver(setError)

  const changesIn = ({ known, picks }: Review) =>
    compareLists(original.known, [
      ...known,
      ...picks.flatMap(({ chosen, list, listed }) =>
        chosen ? [{ show: chosen, list, times: listed.times }] : [],
      ),
    ])

  async function submit() {
    setError('')
    const known: Placement[] = []
    const unknown: { list: TypedList; listed: ListedTitle }[] = []
    for (const { list } of FIELDS) {
      for (const listed of parseTitles(text[list])) {
        const shows = findKnown(original.known, listed, list)
        if (shows.length === 0) unknown.push({ list, listed })
        for (const { show } of shows) known.push({ show, list, times: listed.times })
      }
    }

    const picks = await findShows(unknown)
    if (!picks) return
    const next = { known, picks }
    const changes = changesIn(next)
    // Ask only when a title is ambiguous or something would be lost.
    const needsReview =
      changes.removed.length + changes.restarted.length > 0 ||
      picks.some(({ matches, listed }) => !isCertain(matches, listed))
    if (changes.conflicts.length > 0) setError(conflictMessage(changes))
    else if (needsReview) setReview(next)
    else await apply(changes)
  }

  async function apply({ placed, removed }: ListChanges) {
    setError('')
    if (placed.length + removed.length === 0) return onClose()
    const saved = await save(
      placed,
      removed.map((show) => show.id),
    )
    if (!saved) return
    const hasChanged = saved.added + removed.length > 0
    showToast(
      [hasChanged && 'Updated your lists', saved.note].filter(Boolean).join('. '),
      hasChanged ? saved.undo : undefined,
    )
    onClose()
  }

  const heading = <h2 id="edit-lists-title">{review ? 'Check your changes' : 'Edit your lists'}</h2>
  const errorText = error && (
    <p role="alert" className={dialogStyles.error}>
      {error}
    </p>
  )

  if (progress) {
    return (
      <>
        {heading}
        <SaveProgress progress={progress} onCancel={cancel} />
      </>
    )
  }

  if (review) {
    const changes = changesIn(review)
    const { removed, restarted, conflicts } = changes
    return (
      <>
        {heading}
        {review.picks.length > 0 && (
          <PickList picks={review.picks} onChange={(picks) => setReview({ ...review, picks })} />
        )}
        {removed.length > 0 && (
          <p>
            <strong>
              Taken off these lists, with any marked episodes and rating. Shows on your Watchlist
              stay there:
            </strong>{' '}
            {names(removed)}
          </p>
        )}
        {restarted.length > 0 && (
          <p>
            <strong>No longer finished, so the marked episodes are cleared:</strong>{' '}
            {names(restarted)}
          </p>
        )}
        {conflicts.length > 0 ? <p role="alert">{conflictMessage(changes)}</p> : errorText}
        <div className={styles.actions}>
          <Button
            variant="primary"
            disabled={conflicts.length > 0}
            onClick={() => void apply(changes)}
          >
            Save
          </Button>
          <Button
            onClick={() => {
              setError('')
              setReview(null)
            }}
          >
            Back to lists
          </Button>
        </div>
      </>
    )
  }

  return (
    <form
      className={dialogStyles.form}
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
    >
      {heading}
      <p>
        Separate shows with commas. Put a title that contains a comma in quotes. For finished
        shows, add the number of times you've seen them in brackets, like Friends (3).
      </p>
      <div className={dialogStyles.tabs} role="group" aria-label="List to edit">
        {FIELDS.map(({ list, label }) => (
          <button
            key={list}
            type="button"
            aria-pressed={list === active}
            onClick={() => setActive(list)}
          >
            {label}
          </button>
        ))}
      </div>
      <textarea
        // A new field for each list, so the browser's own undo never mixes them.
        key={active}
        className={styles.titles}
        aria-label={FIELDS.find(({ list }) => list === active)!.label}
        value={text[active]}
        onChange={(event) => setText({ ...text, [active]: event.target.value })}
      />
      {errorText}
      <div className={styles.actions}>
        <Button type="submit" variant="primary">
          Save all lists
        </Button>
        <Button onClick={onClose}>Cancel</Button>
      </div>
    </form>
  )
}
