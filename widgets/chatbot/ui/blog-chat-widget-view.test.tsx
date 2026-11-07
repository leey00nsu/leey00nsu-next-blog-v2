import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import koMessages from '@/messages/ko.json'
import { BlogChatWidgetView } from '@/widgets/chatbot/ui/blog-chat-widget-view'

vi.mock('@/widgets/chatbot/ui/blog-chat-avatar', () => ({
  BlogChatAvatar: ({ state }: { state: string }) => (
    <span data-testid="companion-avatar" data-companion-state={state} />
  ),
}))

function translate(
  key: string,
  values?: Record<string, string | number>,
): string {
  const value = key
    .split('.')
    .reduce<unknown>(
      (current, segment) => (current as Record<string, unknown>)[segment],
      koMessages.chatbot,
    )
  return String(value).replaceAll(/\{(\w+)\}/g, (match, name: string) =>
    String(values?.[name] ?? match),
  )
}

const POST_SLUG = 'building-ai-chat-for-my-blog'

describe('동반자와 실제 SDK 연결', () => {
  beforeEach(() => {
    localStorage.clear()
  })
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('추천 질문의 제목과 현재 글을 전송하고 서버 진행·완료 반응 및 출처를 유지한다', async () => {
    let streamController:
      | ReadableStreamDefaultController<Uint8Array>
      | undefined
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        new ReadableStream<Uint8Array>({
          start(controller) {
            streamController = controller
          },
        }),
        { headers: { 'Content-Type': 'text/event-stream' } },
      ),
    )
    vi.stubGlobal('fetch', fetchMock)
    const user = userEvent.setup()
    render(
      <BlogChatWidgetView
        locale="ko"
        currentPostSlug={POST_SLUG}
        translate={translate}
      />,
    )
    const trigger = screen.getByRole('button', { name: '블로그 Q&A 열기' })
    expect(screen.getByTestId('companion-bubble')).toHaveTextContent(
      '궁금한 게 있으면 불러주세요.',
    )
    await user.click(trigger)
    expect(screen.getByRole('heading', { name: '챗봇' })).toBeInTheDocument()
    expect(
      screen.queryByText('지금 읽는 글에 관해 물어보세요.'),
    ).not.toBeInTheDocument()
    const currentPost = screen.getByTestId('chat-current-post').textContent!
    await user.click(screen.getByRole('button', { name: '이 글 요약' }))
    await waitFor(() => expect(fetchMock).toHaveBeenCalledOnce())
    const request = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(request.metadata).toMatchObject({
      currentPostSlug: POST_SLUG,
      locale: 'ko',
    })
    expect(request.message.content).toContain(
      currentPost.replace('함께 읽는 글 · ', ''),
    )
    expect(screen.getByTestId('companion-avatar')).toHaveAttribute(
      'data-companion-state',
      'thinking',
    )
    expect(screen.getByRole('button', { name: '이 글 요약' })).toBeDisabled()

    function emit(type: string, data: unknown) {
      streamController!.enqueue(
        new TextEncoder().encode(
          `event: lee-chat\ndata: ${JSON.stringify({ version: 1, type, data })}\n\n`,
        ),
      )
    }
    await act(async () => {
      emit('progress', {
        type: 'step',
        step: { id: 'search', label: '관련 글을 검색하고 있어요' },
      })
    })
    await waitFor(() =>
      expect(screen.getByTestId('companion-status')).toHaveTextContent(
        '관련 글을 검색하고 있어요',
      ),
    )
    expect(screen.getByTestId('companion-bubble')).toHaveTextContent(
      '관련 글을 검색하고 있어요',
    )
    await user.click(trigger)
    expect(screen.getByTestId('companion-bubble')).toHaveAttribute(
      'aria-live',
      'polite',
    )
    expect(screen.getByTestId('companion-bubble')).toHaveTextContent(
      '관련 글을 검색하고 있어요',
    )
    await user.click(trigger)
    await act(async () => {
      emit('result', {
        message: {
          id: 'answer-1',
          content: '검색 근거와 출처를 함께 연결하는 글입니다.',
          metadata: {
            blogChatResponse: {
              citations: [
                {
                  title: '관련 원문',
                  url: `/ko/blog/${POST_SLUG}`,
                  sectionTitle: null,
                },
              ],
            },
          },
        },
      })
      streamController!.close()
    })
    await waitFor(() =>
      expect(
        screen.getByText('검색 근거와 출처를 함께 연결하는 글입니다.'),
      ).toBeInTheDocument(),
    )
    expect(screen.getByTestId('companion-avatar')).toHaveAttribute(
      'data-companion-state',
      'happy',
    )
    expect(screen.getByTestId('companion-bubble')).toHaveTextContent(
      '답변을 정리했어요.',
    )
    expect(screen.getByRole('link', { name: /관련 원문/ })).toHaveAttribute(
      'href',
      `/ko/blog/${POST_SLUG}`,
    )
    await waitFor(
      () =>
        expect(screen.getByTestId('companion-avatar')).toHaveAttribute(
          'data-companion-state',
          'idle',
        ),
      { timeout: 3000 },
    )
  })

  it('이동한 글로 추천 질문을 갱신하면서 대화와 입력 초안을 보존한다', async () => {
    const envelope = {
      version: 1,
      type: 'result',
      data: { message: { content: '이전 글 답변' } },
    }
    const fetchMock = vi.fn().mockImplementation(
      () =>
        new Response(`event: lee-chat\ndata: ${JSON.stringify(envelope)}\n\n`, {
          headers: { 'Content-Type': 'text/event-stream' },
        }),
    )
    vi.stubGlobal('fetch', fetchMock)
    const user = userEvent.setup()
    const { rerender } = render(
      <BlogChatWidgetView
        locale="ko"
        currentPostSlug={POST_SLUG}
        translate={translate}
      />,
    )
    await user.click(screen.getByRole('button', { name: '블로그 Q&A 열기' }))
    await user.click(screen.getByRole('button', { name: '이 글 요약' }))
    await screen.findByText('이전 글 답변')
    const input = screen.getByRole('textbox', { name: 'Message' })
    fireEvent.change(input, { target: { value: '작성 중인 질문' } })
    const firstTitle = screen.getByTestId('chat-current-post').textContent
    rerender(
      <BlogChatWidgetView
        locale="ko"
        currentPostSlug="why-use-react-query"
        translate={translate}
      />,
    )
    expect(screen.getByText('이전 글 답변')).toBeInTheDocument()
    expect(input).toHaveValue('작성 중인 질문')
    expect(screen.queryByText(firstTitle!)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: '이 글 요약' })).toBeDisabled()
    expect(screen.getByTestId('chat-current-post')).toHaveTextContent(
      'react-query',
    )
    fireEvent.change(input, { target: { value: '' } })
    await user.click(screen.getByRole('button', { name: '이 글 요약' }))
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    const nextRequest = JSON.parse(fetchMock.mock.calls[1][1].body)
    expect(nextRequest.metadata.currentPostSlug).toBe('why-use-react-query')
    expect(nextRequest.message.content).toContain('react-query')
  })

  it('실패를 캐릭터 상태에 반영하고 창을 접었다 열어도 대화 기록을 유지한다', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: 'bad request' }), {
          status: 400,
        }),
      ),
    )
    const user = userEvent.setup()
    render(<BlogChatWidgetView locale="ko" translate={translate} />)
    await user.click(screen.getByRole('button', { name: '블로그 Q&A 열기' }))
    await user.click(screen.getByRole('button', { name: '글 추천받기' }))
    await waitFor(() =>
      expect(screen.getByTestId('companion-avatar')).toHaveAttribute(
        'data-companion-state',
        'error',
      ),
    )
    const panel = screen.getByRole('region', { name: '챗봇' })
    await user.click(
      within(panel).getByRole('button', { name: '블로그 Q&A 닫기' }),
    )
    await user.click(screen.getByRole('button', { name: '블로그 Q&A 열기' }))
    expect(
      screen.getByText('이 블로그에서 먼저 읽어볼 만한 글을 추천해줘.'),
    ).toBeInTheDocument()
  })
})
