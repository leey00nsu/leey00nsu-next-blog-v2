import { useMemo } from 'react'
import { renderBlogChatMarkdown } from '@/widgets/chatbot/lib/render-blog-chat-markdown'

interface BlogChatMessageContentProps {
  content: string
}

export function BlogChatMessageContent({
  content,
}: BlogChatMessageContentProps) {
  const formattedContent = useMemo(
    () => renderBlogChatMarkdown(content),
    [content],
  )

  return <div className="blog-chat-answer">{formattedContent}</div>
}
