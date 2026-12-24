import { Link, Outlet, ScrollRestoration } from 'react-router'
import { ProfileMenu } from '@/features/backup/ProfileMenu'
import { EarlierPrompt } from '@/features/library/components/EarlierPrompt'
import { useLibrarySync } from '@/features/library/useLibrarySync'
import { QuickSearch } from '@/features/search/QuickSearch'
import { Toaster } from '@/shared/ui/Toaster'
import styles from './Layout.module.css'

export function Layout() {
  useLibrarySync()

  return (
    <div className={styles.app}>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          Binge
        </Link>
        <QuickSearch />
        <ProfileMenu />
      </header>
      <main id="main" className={styles.main} tabIndex={-1}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        Show data from{' '}
        <a href="https://www.tvmaze.com" target="_blank" rel="noreferrer">
          TVmaze
        </a>
        , licensed under{' '}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">
          CC BY-SA
        </a>
        . Your library stays in this browser.
      </footer>
      <EarlierPrompt />
      <Toaster />
      <ScrollRestoration />
    </div>
  )
}
