import type { ChatSubmissionState } from 'lee-chat-sdk'
import type { BlogChatCompanionState } from '@/widgets/chatbot/model/companion'

interface CompanionStatusParameters {
  submission: ChatSubmissionState
  inputValue: string
  isOpen: boolean
  showCompletionReaction: boolean
}

export function selectCompanionState({
  submission,
  inputValue,
  isOpen,
  showCompletionReaction,
}: CompanionStatusParameters): BlogChatCompanionState {
  if (submission.status === 'submitting') return 'thinking'
  if (submission.status === 'failed') return 'error'
  if (showCompletionReaction) return 'happy'
  return isOpen && inputValue.trim() ? 'attentive' : 'idle'
}

export function selectCompanionActivityLabel(
  submission: ChatSubmissionState,
): string | undefined {
  if (submission.status !== 'submitting') return undefined
  return submission.activity.steps.findLast((step) => step.status === 'active')
    ?.label
}
