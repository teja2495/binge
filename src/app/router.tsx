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
            path: 'add-watched',
            lazy: async () => ({
              Component: (await import('@/features/lists/AddWatchedPage')).AddWatchedPage,
            }),
          },
          {
            path: 'shows/:showId',
            lazy: async () => ({
              Component: (await import('@/features/shows/ShowPage')).ShowPage,
            }),
          },
          { path: '*', Component: NotFound },
        ],
      },
    ],
  },
], { basename: import.meta.env.BASE_URL })
