import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Shelf } from '@/features/library/model/types'
import { accountKey } from '@/shared/lib/account'
import { safeLocalStorage } from '@/shared/lib/safeStorage'

export type ListDrafts = Record<Shelf, string>

export const NO_DRAFTS: ListDrafts = { watched: '', watching: '', stopped: '', want: '' }

interface ProfileState {
  name: string
  /** True once the person has gone through, or skipped, every onboarding step. */
  isOnboarded: boolean
  /** Saved so a reload part way continues with the same question. */
  onboardingStep: number
  /** What was typed in each step. Nothing is looked up until the last one. */
  onboardingDrafts: ListDrafts
  setName: (name: string) => void
  setOnboardingStep: (step: number) => void
  setOnboardingDrafts: (drafts: ListDrafts) => void
  finishOnboarding: () => void
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      name: '',
      isOnboarded: false,
      onboardingStep: 0,
      onboardingDrafts: NO_DRAFTS,
      setName: (name) => set({ name: name.trim().slice(0, 40) }),
      setOnboardingStep: (onboardingStep) => set({ onboardingStep }),
      setOnboardingDrafts: (onboardingDrafts) => set({ onboardingDrafts }),
      finishOnboarding: () => set({ isOnboarded: true, onboardingDrafts: NO_DRAFTS }),
    }),
    {
      name: accountKey('binge.profile'),
      version: 2,
      // Version 1 could have drafts without the Watchlist, or none at all.
      migrate: (saved) => {
        const profile = saved as Partial<ProfileState>
        return { ...profile, onboardingDrafts: { ...NO_DRAFTS, ...profile.onboardingDrafts } }
      },
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: ({ name, isOnboarded, onboardingStep, onboardingDrafts }) => ({
        name,
        isOnboarded,
        onboardingStep,
        onboardingDrafts,
      }),
    },
  ),
)
