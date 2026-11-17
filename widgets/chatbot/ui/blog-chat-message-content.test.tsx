import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { BlogChatMessageContent } from '@/widgets/chatbot/ui/blog-chat-message-content'

afterEach(cleanup)

describe('챗봇 응답 포매팅', () => {
  it('추천 글을 문단과 제목이 강조된 번호 목록으로 표시한다', () => {
    render(
      <BlogChatMessageContent
        content={[
          '처음 읽는 글이라면 다음 두 편을 추천합니다.',
          '',
          '1. **블로그 챗봇은 어떻게 RAG까지 가게 됐을까**',
          '',
          '   블로그 탐색과 챗봇 구현 과정을 볼 수 있습니다.',
          '',
          '2. **AI로 인터랙티브 무비 만들기**',
          '',
          '   선택 분기와 엔딩을 설계한 과정을 다룹니다.',
        ].join('\n')}
      />,
    )

    const list = screen.getByRole('list')
    expect(list.tagName).toBe('OL')
    const items = within(list).getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0].querySelector('strong')).toHaveTextContent(
      '블로그 챗봇은 어떻게 RAG까지 가게 됐을까',
    )
    expect(items[1]).toHaveTextContent(
      '선택 분기와 엔딩을 설계한 과정을 다룹니다.',
    )
    expect(
      screen.getByText('처음 읽는 글이라면 다음 두 편을 추천합니다.').tagName,
    ).toBe('P')
  })

  it('일반 문단과 글머리 목록, 기술 용어를 표시한다', () => {
    render(
      <BlogChatMessageContent
        content={
          '첫 번째 문단입니다.\n줄바꿈도 유지합니다.\n\n- `staleTime`은 캐시 설정입니다.\n- *관련 글*을 참고하세요.'
        }
      />,
    )

    expect(screen.getByText(/첫 번째 문단/).textContent).toBe(
      '첫 번째 문단입니다.\n줄바꿈도 유지합니다.',
    )
    expect(screen.getByRole('list').tagName).toBe('UL')
    expect(screen.getByText('staleTime').tagName).toBe('CODE')
    expect(screen.getByText('관련 글').tagName).toBe('EM')
  })

  it('응답의 HTML을 실행하거나 임의의 링크와 이미지를 생성하지 않는다', () => {
    const { container } = render(
      <BlogChatMessageContent
        content={
          '안내입니다.\n\n<img src="/tracking" onerror="alert(1)">\n\n[관련 글](javascript:alert(1))\n\n![추적 이미지](/tracking)'
        }
      />,
    )

    expect(screen.getByText('안내입니다.')).toBeInTheDocument()
    expect(screen.getByText('관련 글')).toBeInTheDocument()
    expect(container.querySelector('img, script, a')).toBeNull()
  })
})
