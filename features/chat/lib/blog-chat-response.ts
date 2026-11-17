import { buildChatRefusalResponse } from '@/features/chat/lib/build-chat-refusal-response'
import type { ChatEvidenceRecord } from '@/features/chat/model/chat-evidence'
import { validateChatCitations } from '@/features/chat/lib/validate-chat-citations'
import type {
  BlogChatModelDraft,
  BlogChatResponse,
} from '@/features/chat/model/chat-schema'
import type { SupportedLocale } from '@/shared/config/constants'

interface FinalizeBlogChatResponseParams {
  draftAnswer: BlogChatModelDraft
  matches: ChatEvidenceRecord[]
  locale: SupportedLocale
}

const BLOG_CHAT_ANSWER_MARKDOWN_PATTERN = {
  IMAGE: /!\[([^\]]*)\]\([^)]+\)/g,
  LINK: /\[([^\]]+)\]\([^)]+\)/g,
  HEADING: /^[ \t]{0,3}#{1,6}\s+/gm,
  STRIKETHROUGH: /~~(.*?)~~/g,
  HTML_TAG: /<[^>]+>/g,
  TRAILING_WHITESPACE: /[ \t]+$/gm,
  EXCESSIVE_NEWLINE: /\n{3,}/g,
} as const

export function formatBlogChatAnswer(answer: string): string {
  return answer
    .replaceAll(BLOG_CHAT_ANSWER_MARKDOWN_PATTERN.IMAGE, '$1')
    .replaceAll(BLOG_CHAT_ANSWER_MARKDOWN_PATTERN.LINK, '$1')
    .replaceAll(BLOG_CHAT_ANSWER_MARKDOWN_PATTERN.HEADING, '')
    .replaceAll(BLOG_CHAT_ANSWER_MARKDOWN_PATTERN.STRIKETHROUGH, '$1')
    .replaceAll(BLOG_CHAT_ANSWER_MARKDOWN_PATTERN.HTML_TAG, '')
    .replaceAll(BLOG_CHAT_ANSWER_MARKDOWN_PATTERN.TRAILING_WHITESPACE, '')
    .replaceAll(BLOG_CHAT_ANSWER_MARKDOWN_PATTERN.EXCESSIVE_NEWLINE, '\n\n')
    .trim()
}

export function finalizeBlogChatResponse({
  draftAnswer,
  matches,
  locale,
}: FinalizeBlogChatResponseParams): BlogChatResponse {
  if (draftAnswer.refusalReason === 'insufficient_evidence') {
    return buildChatRefusalResponse({
      locale,
      refusalReason: 'insufficient_evidence',
    })
  }

  const citations = validateChatCitations({
    usedCitationUrls: draftAnswer.usedCitationUrls,
    matches,
  })
  const matchedCitationUrls = new Set(matches.map((match) => match.url))
  const hasSelectedEvidence = draftAnswer.usedCitationUrls.some(
    (usedCitationUrl) => matchedCitationUrls.has(usedCitationUrl),
  )

  if (!hasSelectedEvidence) {
    return buildChatRefusalResponse({
      locale,
      refusalReason: 'invalid_citations',
    })
  }

  return {
    answer: replaceChatEvidenceIdsWithTitles(
      formatBlogChatAnswer(draftAnswer.answer),
      matches,
    ),
    citations,
    grounded: citations.length > 0,
  }
}

function replaceChatEvidenceIdsWithTitles(
  answer: string,
  matches: ChatEvidenceRecord[],
): string {
  // Match only this request's IDs, longest first. A public URL containing the
  // same path is not an internal identifier and must remain intact.
  return matches
    .toSorted((left, right) => right.id.length - left.id.length)
    .reduce((text, match) => {
      const escapedId = match.id.replaceAll(
        /[.*+?^${}()|[\]\\]/g,
        String.raw`\$&`,
      )
      const identifierPattern = new RegExp(
        `(?<![\\w/])${escapedId}(?![\\w/#?%-])`,
        'g',
      )
      return text.replaceAll(identifierPattern, () => match.title)
    }, answer)
}
