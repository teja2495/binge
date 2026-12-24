import { useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { needsManualInstall, promptInstall, useInstallStore } from '@/features/install/installStore'
import { useLibraryStore } from '@/features/library/model/store'
import { EditLists } from '@/features/lists/EditLists'
import { account } from '@/shared/lib/account'
import { plural } from '@/shared/lib/format'
import { Button } from '@/shared/ui/Button'
import { Menu } from '@/shared/ui/Menu'
import { showToast } from '@/shared/ui/toastStore'
import { exportProfile, importBackup, type ImportMode, readBackup, resetEverything } from './actions'
import type { Backup } from './format'
import styles from './ProfileMenu.module.css'

/** The Profile button in the header, with everything that affects the saved data as a whole. */
export function ProfileMenu() {
  const label = account?.name || 'Profile'
  const id = useId()
  const navigate = useNavigate()
  const fileInput = useRef<HTMLInputElement>(null)
  const importDialog = useRef<HTMLDialogElement>(null)
  const resetDialog = useRef<HTMLDialogElement>(null)
  const installDialog = useRef<HTMLDialogElement>(null)
  const cancelReset = useRef<HTMLButtonElement>(null)
  const [isEditing, setEditing] = useState(false)
  const [pending, setPending] = useState<Backup | null>(null)
  const canPrompt = useInstallStore((state) => state.promptEvent !== null)
  const [isManualInstall] = useState(needsManualInstall)

  function apply(backup: Backup, mode: ImportMode) {
    const undo = importBackup(backup, mode)
    importDialog.current?.close()
    showToast(`Imported ${plural(Object.keys(backup.library).length, 'show')}`, {
      label: 'Undo',
      run: undo,
    })
  }

  async function handleFile(file: File) {
    const backup = await readBackup(file).catch(() => null)
    if (!backup) {
      showToast("That file isn't a Binge profile. Choose a .json file exported from Binge.")
      return
    }
    // With nothing to lose there is nothing to ask.
    if (Object.keys(useLibraryStore.getState().entries).length === 0) {
      apply(backup, 'merge')
      return
    }
    setPending(backup)
    importDialog.current?.showModal()
  }

  function openReset() {
    resetDialog.current?.showModal()
    // So pressing Enter straight away deletes nothing.
    cancelReset.current?.focus()
  }

  function reset() {
    const undo = resetEverything()
    resetDialog.current?.close()
    // Home starts over with onboarding.
    void navigate('/')
    showToast('Everything was reset', { label: 'Undo', run: undo })
  }

  const closesMenu = { type: 'button', popoverTarget: id, popoverTargetAction: 'hide' } as const

  return (
    <div className={styles.profile}>
      <button type="button" className={styles.trigger} popoverTarget={id} title={account?.name}>
        {label}
      </button>
      <Menu id={id}>
        <button {...closesMenu} onClick={() => setEditing(true)}>
          Edit lists
        </button>
        <button {...closesMenu} onClick={() => fileInput.current?.click()}>
          Import
        </button>
        <button {...closesMenu} onClick={() => void exportProfile()}>
          Export
        </button>
        {(canPrompt || isManualInstall) && (
          <button
            {...closesMenu}
            onClick={() => (canPrompt ? promptInstall() : installDialog.current?.showModal())}
          >
            Install app
          </button>
        )}
        <button {...closesMenu} onClick={openReset}>
          Reset
        </button>
        {account && (
          <button {...closesMenu} onClick={() => window.location.assign('/signout-with-chatgpt?return_to=%2F')}>
            Sign out
          </button>
        )}
      </Menu>
      {isEditing && <EditLists onClose={() => setEditing(false)} />}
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

      <dialog
        ref={importDialog}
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
              <Button variant="quiet" onClick={() => importDialog.current?.close()}>
                Cancel
              </Button>
            </div>
          </>
        )}
      </dialog>

      <dialog ref={installDialog} className={styles.dialog} aria-labelledby="install-title">
        <h2 id="install-title">Install Binge</h2>
        <p>Open your browser's Share menu and choose Add to Home Screen.</p>
        <p>
          The installed app keeps its own library. To bring this one along, export your profile
          first, then choose Import from the {account ? 'menu under your name' : 'Profile menu'} in the app.
        </p>
        <div className={styles.actions}>
          <Button variant="primary" onClick={() => installDialog.current?.close()}>
            Got it
          </Button>
          <Button onClick={() => void exportProfile()}>Export profile</Button>
        </div>
      </dialog>

      <dialog
        ref={resetDialog}
        className={styles.dialog}
        role="alertdialog"
        aria-labelledby="reset-title"
        aria-describedby="reset-warning"
      >
        <h2 id="reset-title">Warning: this deletes all your data</h2>
        <p id="reset-warning">
          Your lists, marked episodes, ratings and watch time will be deleted from this browser.
          You can only undo it right afterwards, so export your profile first if you might want it
          back.
        </p>
        <div className={styles.actions}>
          <Button variant="primary" onClick={reset}>
            Reset everything
          </Button>
          <Button onClick={() => void exportProfile()}>Export profile</Button>
          <Button ref={cancelReset} variant="quiet" onClick={() => resetDialog.current?.close()}>
            Cancel
          </Button>
        </div>
      </dialog>
    </div>
  )
}
