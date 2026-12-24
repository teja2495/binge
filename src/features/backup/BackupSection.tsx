import { useRef, useState } from 'react'
import { useLibraryStore } from '@/features/library/model/store'
import { plural } from '@/shared/lib/format'
import { Button } from '@/shared/ui/Button'
import { showToast } from '@/shared/ui/toastStore'
import { exportProfile, importBackup, type ImportMode, readBackup } from './actions'
import styles from './BackupSection.module.css'
import type { Backup } from './format'

export function BackupSection() {
  const fileInput = useRef<HTMLInputElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [pending, setPending] = useState<Backup | null>(null)

  function apply(backup: Backup, mode: ImportMode) {
    const undo = importBackup(backup, mode)
    dialog.current?.close()
    showToast(`Imported ${plural(Object.keys(backup.library).length, 'show')}`, {
      label: 'Undo',
      run: undo,
    })
  }

  async function handleFile(file: File) {
    const backup = await readBackup(file).catch(() => null)
    if (!backup) {
      showToast("That file isn't a Binge profile. Choose a .json file exported from this page.")
      return
    }
    // With nothing to lose there is nothing to ask.
    if (Object.keys(useLibraryStore.getState().entries).length === 0) {
      apply(backup, 'merge')
      return
    }
    setPending(backup)
    dialog.current?.showModal()
  }

  return (
    <section className={styles.section} aria-labelledby="backup">
      <h2 id="backup">Move or back up your profile</h2>
      <p>
        Your profile lives in this browser only. Export it to keep a copy, or import it on another
        device to pick up where you left off.
      </p>
      <div className={styles.actions}>
        <Button variant="primary" onClick={() => void exportProfile()}>
          Export profile
        </Button>
        <Button onClick={() => fileInput.current?.click()}>Import profile</Button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0]
            // Cleared so choosing the same file again still counts as a change.
            event.target.value = ''
            if (file) void handleFile(file)
          }}
        />
      </div>

      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby="import-title"
        onClose={() => setPending(null)}
      >
        {pending && (
          <>
            <h2 id="import-title">
              Import {plural(Object.keys(pending.library).length, 'show')}?
            </h2>
            <p>
              Merge adds them to your library and keeps everything you've marked. Replace swaps
              your whole library for the one in the file.
            </p>
            <div className={styles.actions}>
              <Button variant="primary" onClick={() => apply(pending, 'merge')}>
                Merge
              </Button>
              <Button onClick={() => apply(pending, 'replace')}>Replace</Button>
              <Button variant="quiet" onClick={() => dialog.current?.close()}>
                Cancel
              </Button>
            </div>
          </>
        )}
      </dialog>
    </section>
  )
}
