import { describe, expect, it } from 'vitest'
import koMessages from '@/messages/ko.json'
import enMessages from '@/messages/en.json'
import { buildBlogChatSuggestedQuestions } from '@/widgets/chatbot/lib/suggested-questions'

function translate(
  messages: typeof koMessages.chatbot | typeof enMessages.chatbot,
) {
  return (key: string, values?: Record<string, string | number>) => {
    const value = key
      .split('.')
      .reduce<unknown>(
        (current, segment) => (current as Record<string, unknown>)[segment],
        messages,
      )
    return String(value).replaceAll(/\{(\w+)\}/g, (match, name: string) =>
      String(values?.[name] ?? match),
    )
  }
}

describe('글별 추천 질문', () => {
  it('글 제목과 태그를 실제 질문에 포함하고 라벨은 짧게 만든다', () => {
    const questions = buildBlogChatSuggestedQuestions(
      { slug: 'rag', title: '블로그 RAG 만들기', tags: ['AI', 'RAG'] },
      translate(koMessages.chatbot),
    )
    expect(questions).toHaveLength(3)
    expect(
      questions.every((question) =>
        question.question.includes('블로그 RAG 만들기'),
      ),
    ).toBe(true)
    expect(questions[1].label).toBe('RAG 쉽게 설명')
    expect(questions[1].question).toContain('RAG')
  })
  it('태그가 없거나 공백이면 핵심 개념 질문을 사용한다', () => {
    const questions = buildBlogChatSuggestedQuestions(
      { slug: 'essay', title: '개발 회고', tags: [' '] },
      translate(koMessages.chatbot),
    )
    expect(questions[1].label).toBe('핵심 개념 설명')
    expect(questions[1].question).toContain('개발 회고')
  })
  it('글이 바뀌면 이전 글 제목이 질문에 남지 않는다', () => {
    const first = buildBlogChatSuggestedQuestions(
      { slug: 'first', title: '첫 글', tags: ['React'] },
      translate(koMessages.chatbot),
    )
    const second = buildBlogChatSuggestedQuestions(
      { slug: 'second', title: '둘째 글', tags: ['Next.js'] },
      translate(koMessages.chatbot),
    )
    expect(first[0].question).toContain('첫 글')
    expect(
      second.every((question) => !question.question.includes('첫 글')),
    ).toBe(true)
    expect(second[1].label).toBe('Next.js 쉽게 설명')
  })
  it('영어 글에는 영어 질문을, 목록과 소개에서는 일반 질문을 만든다', () => {
    expect(
      buildBlogChatSuggestedQuestions(
        { slug: 'react', title: 'Learning React', tags: ['React'] },
        translate(enMessages.chatbot),
      )[0].question,
    ).toBe('Summarize the key points of the post “Learning React”.')
    expect(
      buildBlogChatSuggestedQuestions(
        undefined,
        translate(koMessages.chatbot),
      ).map((question) => question.id),
    ).toEqual(['posts', 'projects', 'author'])
  })
})
