'use client'

import { useMemo } from 'react'
import {
  HttpEventStreamChatTransport,
  LEE_CHAT_TEXT_PRESETS,
  LeeChatProvider,
  type ChatActivityEvent,
  type LeeChatRequest,
  type LeeChatResponse,
} from 'lee-chat-sdk'
import { getPostReadingContext } from '@/entities/post/lib/post-reading-context'
import { ROUTES, type SupportedLocale } from '@/shared/config/constants'
import type { BlogChatTranslation } from '@/widgets/chatbot/model/companion'
import type { BlogChatMessageMetadata } from '@/widgets/chatbot/model/message-metadata'
import { BlogChatCompanionWidget } from '@/widgets/chatbot/ui/blog-chat-companion-widget'

const BLOG_CHAT_SDK = {
  APP_ID: 'leey00nsu-next-blog',
  CONVERSATION_ID_PREFIX: 'blog-chat',
  THEME_PRIMARY_COLOR: '#18181b',
  THEME_RADIUS: '1rem',
} as const

interface BlogChatWidgetViewProps {
  locale: SupportedLocale
  currentPostSlug?: string
  translate: BlogChatTranslation
}

export function BlogChatWidgetView({
  locale,
  currentPostSlug,
  translate,
}: BlogChatWidgetViewProps) {
  const currentPost = getPostReadingContext(currentPostSlug, locale)
  const requestTransport = useMemo(
    () =>
      new HttpEventStreamChatTransport<
        LeeChatRequest,
        LeeChatResponse<BlogChatMessageMetadata>,
        ChatActivityEvent
      >({ endpoint: ROUTES.API.CHAT }),
    [],
  )

  return (
    <LeeChatProvider<BlogChatMessageMetadata>
      config={{
        appId: BLOG_CHAT_SDK.APP_ID,
        endpoint: ROUTES.API.CHAT,
        conversation: {
          id: `${BLOG_CHAT_SDK.CONVERSATION_ID_PREFIX}:${locale}`,
          kind: 'assistant',
          metadata: { locale, currentPostSlug },
        },
        metadata: { locale, currentPostSlug },
        initialMessage: translate('emptyTitle'),
        persistence: 'localStorage',
        position: 'bottom-right',
        features: {
          attachments: false,
          realtime: false,
          operatorConsole: false,
        },
        messageStatus: { showSending: false },
        texts: {
          ...LEE_CHAT_TEXT_PRESETS[locale],
          title: translate('companion.name'),
          subtitle: translate('subtitle'),
          triggerLabel: translate('trigger'),
          placeholder: translate('inputPlaceholder'),
          send: translate('send'),
          sending: translate('sending'),
          messageSending: translate('sending'),
          assistantLoading: translate('sending'),
          error: translate('errors.request_failed'),
          retry: translate('retry'),
        },
        theme: {
          primaryColor: BLOG_CHAT_SDK.THEME_PRIMARY_COLOR,
          radius: BLOG_CHAT_SDK.THEME_RADIUS,
        },
        className: {
          root: 'blog-chat-companion z-[60]',
          panel: 'blog-chat-companion-panel',
        },
      }}
      requestTransport={requestTransport}
    >
      <BlogChatCompanionWidget
        currentPost={currentPost}
        translate={translate}
      />
    </LeeChatProvider>
  )
}
