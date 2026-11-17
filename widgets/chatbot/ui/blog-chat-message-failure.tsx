import { CircleAlert, RotateCcw } from 'lucide-react'
import type { BlogChatTranslation } from '@/widgets/chatbot/model/companion'

interface BlogChatMessageFailureProps {
  isSubmitting: boolean
  translate: BlogChatTranslation
  onRetry: () => void
}

export function BlogChatMessageFailure({
  isSubmitting,
  translate,
  onRetry,
}: BlogChatMessageFailureProps) {
  return (
    <div className="blog-chat-message-failure">
      <p className="blog-chat-message-failure-description" role="status">
        <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
        <span>{translate('errors.response_unavailable')}</span>
      </p>
      <button
        type="button"
        className="blog-chat-message-retry"
        disabled={isSubmitting}
        onClick={onRetry}
      >
        <RotateCcw aria-hidden="true" className="size-3.5 shrink-0" />
        {translate('retry')}
      </button>
    </div>
  )
}
