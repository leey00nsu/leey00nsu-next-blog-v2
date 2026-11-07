import { ArrowUpRight } from 'lucide-react'
import type { BlogChatResponse } from '@/features/chat/model/chat-schema'
import type { BlogChatTranslation } from '@/widgets/chatbot/model/companion'

interface BlogChatMessageFooterProps {
  response?: BlogChatResponse
  translate: BlogChatTranslation
}

export function BlogChatMessageFooter({
  response,
  translate,
}: BlogChatMessageFooterProps) {
  if (!response?.citations?.length) return null
  return (
    <div className="mt-3 flex flex-col gap-2 border-t pt-3">
      <p className="text-muted-foreground mt-1 text-xs">
        {translate('sources')}
      </p>
      {response.citations.map((citation) => (
        <a
          key={citation.url}
          href={citation.url}
          className="hover:bg-muted/70 flex items-center justify-between rounded-lg border px-3 py-2 text-sm transition-colors"
        >
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-medium">{citation.title}</span>
            <span className="text-muted-foreground truncate text-xs">
              {citation.sectionTitle ?? citation.url}
            </span>
          </span>
          <ArrowUpRight className="size-4 shrink-0" />
        </a>
      ))}
    </div>
  )
}
