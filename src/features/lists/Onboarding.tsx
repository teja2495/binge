import type { Shelf } from '@/features/library/model/types'
import { useProfileStore } from '@/features/profile/profileStore'
import { AddShows } from './AddShows'

const STEPS: Shelf[] = ['watched', 'watching', 'stopped', 'want']

/** The first thing a new person sees. Every step can be skipped, and all are saved at the end. */
export function Onboarding() {
  const {
    onboardingStep,
    onboardingDrafts,
    setOnboardingStep,
    setOnboardingDrafts,
    finishOnboarding,
  } = useProfileStore()

  return (
    <>
      <title>Welcome to Binge</title>
      <AddShows
        lists={STEPS}
        step={Math.min(onboardingStep, STEPS.length - 1)}
        onStep={setOnboardingStep}
        drafts={onboardingDrafts}
        onDrafts={setOnboardingDrafts}
        onDone={() => {
          finishOnboarding()
          window.scrollTo(0, 0)
        }}
        skipLabel="Skip"
      />
    </>
  )
}
