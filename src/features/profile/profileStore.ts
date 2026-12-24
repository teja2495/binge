import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { safeLocalStorage } from '@/shared/lib/safeStorage'

interface ProfileState {
  name: string
  setName: (name: string) => void
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      name: '',
      setName: (name) => set({ name: name.trim().slice(0, 40) }),
    }),
    {
      name: 'binge.profile',
      version: 1,
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: ({ name }) => ({ name }),
    },
  ),
)
