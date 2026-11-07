'use client'

import { useLocale, useTranslations } from 'next-intl'
import { usePathname } from 'next/navigation'
import type { SupportedLocale } from '@/shared/config/constants'
import { BlogChatWidgetView } from '@/widgets/chatbot/ui/blog-chat-widget-view'

const BLOG_CHAT_WIDGET_PATH = {
  VISIBLE_PATH_PATTERN: /^\/(ko|en)\/(blog|about|projects)(\/|$)/,
  BLOG_DETAIL_PATH_PATTERN: /^\/(ko|en)\/blog\/([^/?#]+)$/,
} as const

export function BlogChatWidget() {
  const locale = useLocale() as SupportedLocale
  const pathname = usePathname()
  const translate = useTranslations('chatbot')
  const currentPostSlug = pathname.match(
    BLOG_CHAT_WIDGET_PATH.BLOG_DETAIL_PATH_PATTERN,
  )?.[2]

  if (!BLOG_CHAT_WIDGET_PATH.VISIBLE_PATH_PATTERN.test(pathname)) return null

  return (
    <BlogChatWidgetView
      locale={locale}
      currentPostSlug={currentPostSlug}
      translate={translate}
    />
  )
}
