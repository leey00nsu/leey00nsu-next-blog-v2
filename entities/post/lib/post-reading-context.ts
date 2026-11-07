import type {
  GeneratedPostReadingContextMap,
  PostReadingContext,
} from '@/entities/post/model/types'
import { POST_READING_CONTEXTS } from '@/entities/post/config/post-reading-context.generated'
import { LOCALES, type SupportedLocale } from '@/shared/config/constants'

export function getPostReadingContext(
  slug: string | undefined,
  locale: SupportedLocale,
): PostReadingContext | undefined {
  if (!slug) return undefined
  const contexts: GeneratedPostReadingContextMap = POST_READING_CONTEXTS
  return contexts[locale][slug] ?? contexts[LOCALES.DEFAULT][slug]
}
