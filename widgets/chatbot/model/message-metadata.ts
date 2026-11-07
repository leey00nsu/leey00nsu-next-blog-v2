import type { BlogChatResponse } from '@/features/chat/model/chat-schema'
import type { ChatConversationState } from '@/features/chat/model/chat-conversation-state'

export interface BlogChatMessageMetadata {
  blogChatResponse?: BlogChatResponse
  conversationState?: ChatConversationState
}
