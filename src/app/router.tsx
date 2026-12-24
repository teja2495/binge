import { createBrowserRouter } from 'react-router'
import { Layout } from './Layout'
import { NotFound, RouteError } from './RouteError'

/** Each page is its own chunk, so opening one never downloads the others. */
export const router = createBrowserRouter([
  {
    Component: Layout,
    HydrateFallback: () => null,
    children: [
      {
        ErrorBoundary: RouteError,
        children: [
          {
            index: true,
            lazy: async () => ({ Component: (await import('@/features/home/HomePage')).HomePage }),
          },
          {
            path: 'search',
            lazy: async () => ({
              Component: (await import('@/features/search/SearchPage')).SearchPage,
            }),
          },
          {
            path: 'add-watched',
            lazy: async () => ({
              Component: (await import('@/features/add-watched/AddWatchedPage')).AddWatchedPage,
            }),
          },
          {
            path: 'shows/:showId',
            lazy: async () => ({
              Component: (await import('@/features/shows/ShowPage')).ShowPage,
            }),
          },
          {
            path: 'library',
            lazy: async () => ({
              Component: (await import('@/features/library/LibraryPage')).LibraryPage,
            }),
          },
          {
            path: 'profile',
            lazy: async () => ({
              Component: (await import('@/features/profile/ProfilePage')).ProfilePage,
            }),
          },
          { path: '*', Component: NotFound },
        ],
      },
    ],
  },
])
