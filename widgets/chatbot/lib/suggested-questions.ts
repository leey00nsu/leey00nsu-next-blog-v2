import type { PostReadingContext } from '@/entities/post/model/types'
import { BLOG_CHAT_COMPANION } from '@/widgets/chatbot/config/companion'
import type {
  BlogChatSuggestedQuestion,
  BlogChatTranslation,
} from '@/widgets/chatbot/model/companion'

export function buildBlogChatSuggestedQuestions(
  currentPost: PostReadingContext | undefined,
  translate: BlogChatTranslation,
): BlogChatSuggestedQuestion[] {
  if (!currentPost) {
    return ['posts', 'projects', 'author'].map((id) => ({
      id,
      label: translate(`companion.suggestions.${id}Label`),
      question: translate(`companion.suggestions.${id}Question`),
    }))
  }

  const topics = currentPost.tags.map((tag) => tag.trim()).filter(Boolean)
  const topic =
    topics.find(
      (tag) => !BLOG_CHAT_COMPANION.GENERAL_TOPICS.includes(tag.toLowerCase()),
    ) ?? topics[0]
  const suggestions = [
    {
      id: 'summary',
      label: translate('companion.suggestions.summaryLabel'),
      question: translate('companion.suggestions.summaryQuestion', {
        title: currentPost.title,
      }),
    },
    {
      id: 'explain',
      label: topic
        ? translate('companion.suggestions.topicLabel', { topic })
        : translate('companion.suggestions.explainLabel'),
      question: topic
        ? translate('companion.suggestions.topicQuestion', {
            title: currentPost.title,
            topic,
          })
        : translate('companion.suggestions.explainQuestion', {
            title: currentPost.title,
          }),
    },
    {
      id: 'related',
      label: translate('companion.suggestions.relatedLabel'),
      question: translate('companion.suggestions.relatedQuestion', {
        title: currentPost.title,
      }),
    },
  ]
  return suggestions
}
