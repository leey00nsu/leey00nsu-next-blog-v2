import { FileText } from 'lucide-react'
import type { PostReadingContext } from '@/entities/post/model/types'
import type {
  BlogChatSuggestedQuestion,
  BlogChatTranslation,
} from '@/widgets/chatbot/model/companion'

interface BlogChatSuggestedQuestionsProps {
  currentPost?: PostReadingContext
  questions: BlogChatSuggestedQuestion[]
  disabled: boolean
  translate: BlogChatTranslation
  onSelect: (question: string) => void
}

export function BlogChatSuggestedQuestions({
  currentPost,
  questions,
  disabled,
  translate,
  onSelect,
}: BlogChatSuggestedQuestionsProps) {
  return (
    <div className="blog-chat-suggestions mt-3 space-y-2">
      {currentPost ? (
        <p
          className="text-muted-foreground flex min-w-0 items-start gap-1.5 text-xs leading-relaxed"
          data-testid="chat-current-post"
        >
          <FileText aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
          <span>
            {translate('companion.currentPost', { title: currentPost.title })}
          </span>
        </p>
      ) : null}
      <div
        role="group"
        aria-label={translate('companion.suggestions.label')}
        className="flex flex-wrap gap-1.5"
      >
        {questions.map((question) => (
          <button
            key={question.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(question.question)}
            className="border-border bg-background text-foreground hover:bg-muted min-h-9 max-w-full rounded-full border px-3 py-1.5 text-xs leading-relaxed break-words transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {question.label}
          </button>
        ))}
      </div>
    </div>
  )
}
