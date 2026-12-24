import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { needsManualInstall, promptInstall, useInstallStore } from '@/features/install/installStore'
import { useLibraryStore } from '@/features/library/model/store'
import { EditLists } from '@/features/lists/EditLists'
import { account } from '@/shared/lib/account'
import { cx } from '@/shared/lib/cx'
import { plural } from '@/shared/lib/format'
import { Button } from '@/shared/ui/Button'
import { showToast } from '@/shared/ui/toastStore'
import { exportProfile, importBackup, type ImportMode, readBackup, resetEverything } from './actions'
import type { Backup } from './format'
import styles from './ProfileMenu.module.css'

/** The Profile button in the header, with everything that affects the saved data as a whole. */
export function ProfileMenu() {
  const label = account?.name || 'Profile'
  const navigate = useNavigate()
  const fileInput = useRef<HTMLInputElement>(null)
  const profileDialog = useRef<HTMLDialogElement>(null)
  const importDialog = useRef<HTMLDialogElement>(null)
  const resetDialog = useRef<HTMLDialogElement>(null)
  const installDialog = useRef<HTMLDialogElement>(null)
  const cancelReset = useRef<HTMLButtonElement>(null)
  const [isEditing, setEditing] = useState(false)
  const [pending, setPending] = useState<Backup | null>(null)
  const showCount = useLibraryStore((state) => Object.keys(state.entries).length)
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

  /** Closes the popup first, so anything the action opens takes its place. */
  function choose(action: () => void) {
    profileDialog.current?.close()
    action()
  }

  return (
    <div className={styles.profile}>
      <button
        type="button"
        className={styles.trigger}
        aria-haspopup="dialog"
        title={account?.name}
        onClick={() => profileDialog.current?.showModal()}
      >
        {label}
      </button>
      <dialog
        ref={profileDialog}
        className={cx(styles.dialog, styles.panel)}
        aria-labelledby="profile-title"
        // The content fills the dialog, so only the backdrop is a click on the dialog itself.
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
      >
        <div className={styles.content}>
          <header className={styles.heading}>
            <div>
              <h2 id="profile-title">{label}</h2>
              <p>{plural(showCount, 'show')} in your library</p>
            </div>
            <button
              type="button"
              className={styles.close}
              aria-label="Close"
              onClick={() => profileDialog.current?.close()}
            >
              <Icon path="M6 6l12 12M18 6L6 18" />
            </button>
          </header>
          <div className={styles.options}>
            <Option
              icon="M4 6h10M4 12h7M4 18h5M13.5 18.5l.5-3 5.5-5.5 2.5 2.5-5.5 5.5z"
              title="Edit lists"
              detail="Change your lists as text"
              onClick={() => choose(() => setEditing(true))}
            />
            <Option
              icon="M12 4v11M7.5 10.5L12 15l4.5-4.5M4 16v4h16v-4"
              title="Import"
              detail="Bring in a library from a Binge file"
              onClick={() => choose(() => fileInput.current?.click())}
            />
            <Option
              icon="M12 15V4M7.5 8.5L12 4l4.5 4.5M4 16v4h16v-4"
              title="Export"
              detail="Save a copy of your library"
              onClick={() => choose(() => void exportProfile())}
            />
            {(canPrompt || isManualInstall) && (
              <Option
                icon="M7 2.5h10v19H7zM11 18.5h2"
                title="Install app"
                detail="Open Binge like any other app"
                onClick={() =>
                  choose(() => (canPrompt ? promptInstall() : installDialog.current?.showModal()))
                }
              />
            )}
          </div>
          <div className={styles.options}>
            <Option
              icon="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"
              title="Reset"
              detail="Delete all your data and start over"
              onClick={() => choose(openReset)}
            />
            {account && (
              <Option
                icon="M10 4H4v16h6M9 12h11M16 8l4 4-4 4"
                title="Sign out"
                onClick={() =>
                  choose(() => window.location.assign('/signout-with-chatgpt?return_to=%2F'))
                }
              />
            )}
          </div>
        </div>
      </dialog>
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
          first, then open {account ? 'your name' : 'Profile'} in the app and choose Import.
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

interface OptionProps {
  icon: string
  title: string
  detail?: string
  onClick: () => void
}

function Option({ icon, title, detail, onClick }: OptionProps) {
  return (
    <button type="button" className={styles.option} onClick={onClick}>
      <Icon path={icon} />
      <span>
        <strong>{title}</strong>
        {detail && <small>{detail}</small>}
      </span>
    </button>
  )
}

function Icon({ path }: { path: string }) {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path d={path} />
    </svg>
  )
}
