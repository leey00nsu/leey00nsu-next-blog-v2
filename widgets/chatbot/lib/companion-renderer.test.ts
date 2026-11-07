import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { avatarFrame } from 'open-bot-avatar'
import { mountCompanionRenderer } from '@/widgets/chatbot/lib/companion-renderer'

vi.mock('open-bot-avatar', async (importOriginal) => {
  const original = await importOriginal<typeof import('open-bot-avatar')>()
  return { ...original, avatarFrame: vi.fn(original.avatarFrame) }
})

describe('등장 첫 프레임의 마우스 시선', () => {
  let canvas: HTMLCanvasElement
  let frame: FrameRequestCallback
  let renderer: ReturnType<typeof mountCompanionRenderer>

  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal('Path2D', class {})
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(pointer: fine)',
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }))
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      frame = callback
      return 1
    })
    vi.stubGlobal('cancelAnimationFrame', vi.fn())
    vi.stubGlobal('innerWidth', 1000)
    vi.stubGlobal('innerHeight', 800)
    const avatar = document.createElement('span')
    avatar.className = 'blog-chat-avatar'
    avatar.getBoundingClientRect = () =>
      ({ left: 900, top: 700, width: 80, height: 80 }) as DOMRect
    canvas = document.createElement('canvas')
    avatar.append(canvas)
    document.body.append(avatar)
    const context = Object.fromEntries(
      [
        'setTransform',
        'clearRect',
        'scale',
        'transform',
        'save',
        'restore',
        'fill',
        'beginPath',
        'moveTo',
        'lineTo',
        'closePath',
        'ellipse',
        'stroke',
      ].map((name) => [name, vi.fn()]),
    )
    vi.spyOn(canvas, 'getContext').mockReturnValue(
      context as unknown as CanvasRenderingContext2D,
    )
  })

  afterEach(() => {
    renderer?.destroy()
    document.body.replaceChildren()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('준비 표시를 하기 전 첫 그림부터 마우스를 완전히 바라본다', () => {
    renderer = mountCompanionRenderer(canvas, {
      state: 'idle',
      pointer: { x: 470, y: 370 },
    })
    expect(canvas.dataset.ready).toBeUndefined()
    frame(100)
    expect(vi.mocked(avatarFrame).mock.calls[0][1]?.gaze).toEqual({
      x: -0.5,
      y: -0.5,
      weight: 1,
    })
    expect(canvas.dataset.ready).toBe('true')

    globalThis.dispatchEvent(
      new MouseEvent('pointermove', {
        clientX: 970,
        clientY: 770,
      }),
    )
    frame(150)
    const gaze = vi.mocked(avatarFrame).mock.lastCall?.[1]?.gaze
    expect(gaze?.x).toBeGreaterThan(-0.5)
    expect(gaze?.x).toBeLessThan(0.5)
  })

  it('처음 위치를 늦게 받아도 정면에서 천천히 돌지 않고 곧바로 맞춘다', () => {
    renderer = mountCompanionRenderer(canvas, { state: 'idle' })
    frame(100)
    globalThis.dispatchEvent(
      new MouseEvent('pointerover', {
        clientX: 470,
        clientY: 370,
      }),
    )
    frame(150)
    expect(vi.mocked(avatarFrame).mock.lastCall?.[1]?.gaze).toEqual({
      x: -0.5,
      y: -0.5,
      weight: 1,
    })
  })
})
