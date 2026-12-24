import { useNavigate } from 'react-router'
import { useToday } from '@/features/shows/useToday'
import { useProfileStore } from '@/features/profile/profileStore'
import { Hero } from '@/features/shows/components/Hero'
import { AddWatched } from './AddWatched'

/** The first thing a new person sees, and later a page for adding more shows at once. */
export function AddWatchedPage() {
  const navigate = useNavigate()
  const { isOnboarded, finishOnboarding } = useProfileStore()
  const { data: today } = useToday()

  const leave = () => {
    finishOnboarding()
    void navigate('/')
  }

  return (
    <>
      <title>Add shows you've watched | Binge</title>
      <Hero show={today?.[0]} title="What have you watched?" size="short">
        <AddWatched
          onDone={leave}
          onSkip={leave}
          skipLabel={isOnboarded ? 'Cancel' : 'Skip for now'}
        />
      </Hero>
    </>
  )
}
