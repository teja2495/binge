import { useProfileStore } from '../profileStore'
import styles from './NameField.module.css'

/** The page heading, edited in place. Saves on Enter or when focus leaves. */
export function NameField() {
  const { name, setName } = useProfileStore()
  return (
    <h1>
      <input
        key={name}
        className={styles.name}
        defaultValue={name}
        placeholder="Add your name"
        aria-label="Your name"
        maxLength={40}
        autoComplete="nickname"
        onBlur={(event) => setName(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur()
        }}
      />
    </h1>
  )
}
