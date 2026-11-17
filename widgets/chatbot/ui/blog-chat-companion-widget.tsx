'use client'

import { LeeChatWidget, useLeeChat } from 'lee-chat-sdk'
import type { PostReadingContext } from '@/entities/post/model/types'
import { cn } from '@/shared/lib/utils'
import { buildBlogChatSuggestedQuestions } from '@/widgets/chatbot/lib/suggested-questions'
import type { BlogChatTranslation } from '@/widgets/chatbot/model/companion'
import type { BlogChatMessageMetadata } from '@/widgets/chatbot/model/message-metadata'
import { useCompanionState } from '@/widgets/chatbot/model/use-companion-state'
import { useCompanionBubbleMotion } from '@/widgets/chatbot/model/use-companion-bubble-motion'
import { BlogChatAvatar } from '@/widgets/chatbot/ui/blog-chat-avatar'
import { BlogChatCompanionHeader } from '@/widgets/chatbot/ui/blog-chat-companion-header'
import { BlogChatMessageContent } from '@/widgets/chatbot/ui/blog-chat-message-content'
import { BlogChatMessageFooter } from '@/widgets/chatbot/ui/blog-chat-message-footer'
import { BlogChatMessageFailure } from '@/widgets/chatbot/ui/blog-chat-message-failure'
import { BlogChatSubmitContent } from '@/widgets/chatbot/ui/blog-chat-submit-content'
import { BlogChatSuggestedQuestions } from '@/widgets/chatbot/ui/blog-chat-suggested-questions'

interface BlogChatCompanionWidgetProps {
  currentPost?: PostReadingContext
  translate: BlogChatTranslation
}

export function BlogChatCompanionWidget({
  currentPost,
  translate,
}: BlogChatCompanionWidgetProps) {
  const { chat, isOpen } = useLeeChat<BlogChatMessageMetadata>()
  const { state, activityLabel } = useCompanionState()
  const questions = buildBlogChatSuggestedQuestions(currentPost, translate)
  const statusLabelState = state === 'attentive' ? 'idle' : state
  const statusLabel =
    activityLabel ?? translate(`companion.status.${statusLabelState}`)
  const bubbleReference = useCompanionBubbleMotion(statusLabel)

  function handleSelectQuestion(question: string) {
    if (chat.isSubmitting || chat.inputValue.trim()) return
    void chat.submitMessage(question)
  }

  return (
    <LeeChatWidget<BlogChatMessageMetadata>
      renderHeader={({ close }) => (
        <BlogChatCompanionHeader
          statusLabel={statusLabel}
          translate={translate}
          onClose={close}
        />
      )}
      renderAssistantContent={({ message }) => (
        <BlogChatMessageContent
          content={message.parts
            .filter((part) => part.type === 'text')
            .map((part) => part.text)
            .join('\n\n')}
        />
      )}
      renderMessageFooter={({ message }) => (
        <BlogChatMessageFooter
          response={message.metadata?.blogChatResponse}
          translate={translate}
        />
      )}
      renderMessageStatus={({ message, defaultContent, retryMessage }) =>
        message.role === 'user' && message.status === 'failed' ? (
          <BlogChatMessageFailure
            isSubmitting={chat.isSubmitting}
            translate={translate}
            onRetry={() => retryMessage(message.id)}
          />
        ) : (
          defaultContent
        )
      }
      renderSubmitContent={({ isSubmitting, isUploading }) => (
        <BlogChatSubmitContent
          isSubmitting={isSubmitting}
          isUploading={isUploading}
        />
      )}
      renderComposerFooter={({ isSubmitting, inputValue }) => (
        <BlogChatSuggestedQuestions
          currentPost={currentPost}
          questions={questions}
          disabled={isSubmitting || Boolean(inputValue.trim())}
          translate={translate}
          onSelect={handleSelectQuestion}
        />
      )}
      renderTrigger={({ toggle }) => (
        <button
          type="button"
          aria-label={isOpen ? translate('close') : translate('open')}
          aria-expanded={isOpen}
          onClick={toggle}
          data-state={state}
          className="blog-chat-companion-trigger text-foreground relative flex flex-col items-end gap-3 rounded-2xl bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <span
            className="blog-chat-companion-bubble-entrance"
            data-testid="companion-bubble"
            role="status"
            aria-live={isOpen ? 'off' : 'polite'}
            aria-atomic="true"
          >
            <span ref={bubbleReference} className="blog-chat-companion-bubble">
              <span
                className={cn(
                  'blog-chat-companion-bubble-text',
                  state === 'thinking' &&
                    'lee-chat-activity-step-label--active',
                )}
              >
                {statusLabel}
              </span>
            </span>
          </span>
          <BlogChatAvatar state={state} />
        </button>
      )}
    />
  )
}
