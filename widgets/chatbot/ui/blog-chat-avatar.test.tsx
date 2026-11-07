import { cleanup, fireEvent, render, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mountCompanionRenderer } from '@/widgets/chatbot/lib/companion-renderer'
import { BlogChatAvatar } from '@/widgets/chatbot/ui/blog-chat-avatar'

vi.mock('@/widgets/chatbot/lib/companion-renderer', () => ({
  mountCompanionRenderer: vi.fn(),
}))

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

describe('렌더러 로딩 중 마우스 위치', () => {
  it('엔진이 준비되기 전에 움직인 마우스 위치를 첫 렌더링에 전달한다', async () => {
    const destroy = vi.fn()
    vi.mocked(mountCompanionRenderer).mockReturnValue({
      update: vi.fn(),
      destroy,
    })
    const { unmount } = render(<BlogChatAvatar state="idle" />)
    fireEvent.pointerMove(document.documentElement, {
      clientX: 120,
      clientY: 230,
    })
    await waitFor(() => expect(mountCompanionRenderer).toHaveBeenCalledOnce())
    expect(vi.mocked(mountCompanionRenderer).mock.calls[0][1]).toEqual({
      state: 'idle',
      pointer: { x: 120, y: 230 },
    })
    unmount()
    expect(destroy).toHaveBeenCalledOnce()
  })

  it('canvas를 사용할 수 없으면 정지 이미지의 등장도 계속 진행한다', async () => {
    vi.mocked(mountCompanionRenderer).mockReset()
    const { container } = render(<BlogChatAvatar state="idle" />)
    await waitFor(() =>
      expect(container.querySelector('canvas')).toHaveAttribute(
        'data-ready',
        'fallback',
      ),
    )
  })
})
