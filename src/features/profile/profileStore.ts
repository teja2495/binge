import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { safeLocalStorage } from '@/shared/lib/safeStorage'

interface ProfileState {
  name: string
  /** True once the person has listed the shows they've watched, or skipped it. */
  isOnboarded: boolean
  setName: (name: string) => void
  finishOnboarding: () => void
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      name: '',
      isOnboarded: false,
      setName: (name) => set({ name: name.trim().slice(0, 40) }),
      finishOnboarding: () => set({ isOnboarded: true }),
    }),
    {
      name: 'binge.profile',
      version: 1,
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: ({ name, isOnboarded }) => ({ name, isOnboarded }),
    },
  ),
)
