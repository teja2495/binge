import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { useLibrarySync } from '@/features/library/useLibrarySync'
import { QuickSearch } from '@/features/search/QuickSearch'
import { Toaster } from '@/shared/ui/Toaster'
import styles from './Layout.module.css'

const LINKS = [
  { to: '/search', label: 'Search' },
  { to: '/library', label: 'Library' },
  { to: '/profile', label: 'Profile' },
]

export function Layout() {
  useLibrarySync()
  const { pathname } = useLocation()

  return (
    <div className={styles.app}>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          Binge
        </Link>
        {/* The search page has its own, larger field. */}
        {pathname !== '/search' && <QuickSearch />}
        <nav className={styles.nav} aria-label="Main">
          {LINKS.map(({ to, label }) => (
            <NavLink key={to} to={to}>
              {label}
            </NavLink>
          ))}
        </nav>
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
      <Toaster />
      <ScrollRestoration />
    </div>
  )
}
