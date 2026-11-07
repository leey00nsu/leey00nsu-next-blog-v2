export type BlogChatCompanionState =
  | 'idle'
  | 'attentive'
  | 'thinking'
  | 'happy'
  | 'error'

export interface BlogChatTranslation {
  (key: string, values?: Record<string, string | number>): string
}

export interface BlogChatSuggestedQuestion {
  id: string
  label: string
  question: string
}
