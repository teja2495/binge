import { useState } from 'react'
import { useNavigate } from 'react-router'
import { NO_DRAFTS } from '@/features/profile/profileStore'
import { AddShows } from './AddShows'

/** For adding many watched shows at once, after onboarding. */
export function AddWatchedPage() {
  const navigate = useNavigate()
  const [drafts, setDrafts] = useState(NO_DRAFTS)
  const leave = () => void navigate('/')

  return (
    <>
      <title>Add shows you've watched | Binge</title>
      <AddShows
        lists={['watched']}
        step={0}
        onStep={() => {}}
        drafts={drafts}
        onDrafts={setDrafts}
        onDone={leave}
        skipLabel="Cancel"
        onSkip={leave}
      />
    </>
  )
}
