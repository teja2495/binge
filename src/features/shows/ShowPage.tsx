import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useParams } from 'react-router'
import { ApiError } from '@/api/tvmaze/client'
import { NotFound } from '@/app/RouteError'
import { useLibraryStore } from '@/features/library/model/store'
import { LoadError } from '@/shared/ui/Message'
import { EpisodeGuide } from './components/EpisodeGuide'
import { ShowHeader } from './components/ShowHeader'
import { showQueries } from './queries'

export function ShowPage() {
  const id = Number(useParams().showId)
  // Remounting per show resets which seasons are open.
  return Number.isInteger(id) && id > 0 ? <ShowDetails key={id} id={id} /> : <NotFound />
}

function ShowDetails({ id }: { id: number }) {
  const show = useQuery(showQueries.detail(id))
  const episodes = useQuery(showQueries.episodes(id))
  const sync = useLibraryStore((state) => state.sync)

  useEffect(() => {
    if (show.data && episodes.data) sync(show.data, episodes.data)
  }, [show.data, episodes.data, sync])

  if (show.isError) {
    return show.error instanceof ApiError && show.error.status === 404 ? (
      <NotFound />
    ) : (
      <LoadError what="this show" onRetry={() => void show.refetch()} />
    )
  }
  if (show.isPending) return <p role="status">Loading show…</p>

  return (
    <>
      <title>{`${show.data.name} | Binge`}</title>
      <ShowHeader show={show.data} />
      {episodes.isError ? (
        <LoadError what="the episodes" onRetry={() => void episodes.refetch()} />
      ) : episodes.isPending ? (
        <p role="status">Loading episodes…</p>
      ) : (
        <EpisodeGuide show={show.data} episodes={episodes.data} />
      )}
    </>
  )
}
