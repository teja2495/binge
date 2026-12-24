import { create } from 'zustand'
import type { EarlierChoice } from './model/types'

interface EarlierPrompt {
  showName: string
  count: number
  onAnswer: (choice: EarlierChoice, remember: boolean) => void
}

/** The question about earlier episodes that is open now, if any. */
export const useEarlierPromptStore = create<{ prompt: EarlierPrompt | null }>(() => ({
  prompt: null,
}))

export const askAboutEarlier = (prompt: EarlierPrompt) =>
  useEarlierPromptStore.setState({ prompt })

export const closeEarlierPrompt = () => useEarlierPromptStore.setState({ prompt: null })
