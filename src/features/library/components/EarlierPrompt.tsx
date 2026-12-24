import { useEffect, useRef, useState } from 'react'
import { plural } from '@/shared/lib/format'
import { Button } from '@/shared/ui/Button'
import { closeEarlierPrompt, useEarlierPromptStore } from '../earlierPromptStore'
import type { EarlierChoice } from '../model/types'
import styles from './EarlierPrompt.module.css'

/** Asks whether the episodes before the one just marked were watched too. */
export function EarlierPrompt() {
  const isOpen = useEarlierPromptStore((state) => state.prompt !== null)
  // Mounted only while open, so the checkbox starts empty every time.
  return isOpen && <PromptDialog />
}

function PromptDialog() {
  const prompt = useEarlierPromptStore((state) => state.prompt)
  const dialog = useRef<HTMLDialogElement>(null)
  const [remember, setRemember] = useState(false)
  useEffect(() => dialog.current?.showModal(), [])

  if (!prompt) return null

  function answer(choice: EarlierChoice) {
    prompt?.onAnswer(choice, remember)
    // Closing it this way first returns focus to the episode.
    dialog.current?.close()
  }

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="earlier-title"
      aria-describedby="earlier-text"
      onClose={closeEarlierPrompt}
    >
      <h2 id="earlier-title">Mark all previous episodes as watched?</h2>
      <p id="earlier-text">
        {plural(prompt.count, 'earlier episode')} of {prompt.showName}{' '}
        {prompt.count === 1 ? "isn't" : "aren't"} marked yet.
      </p>
      <label className={styles.remember}>
        <input
          type="checkbox"
          checked={remember}
          onChange={(event) => setRemember(event.target.checked)}
        />
        Remember this for this show
      </label>
      <div className={styles.actions}>
        <Button variant="primary" autoFocus onClick={() => answer('mark')}>
          Mark all previous
        </Button>
        <Button onClick={() => answer('leave')}>Only this episode</Button>
      </div>
    </dialog>
  )
}
