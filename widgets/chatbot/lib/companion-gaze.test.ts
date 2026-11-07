import { describe, expect, it } from 'vitest'
import { calcCompanionGaze } from '@/widgets/chatbot/lib/companion-gaze'

const SCREEN = {
  rectangle: { left: 900, top: 700, width: 80, height: 80 },
  viewport: { width: 1000, height: 800 },
}

describe('화면 전체를 따라가는 동반자 시선', () => {
  it('캐릭터에서 먼 화면에서도 마우스 방향을 유지한다', () => {
    expect(
      calcCompanionGaze({ ...SCREEN, pointer: { x: 470, y: 370 } }),
    ).toEqual({ x: -0.5, y: -0.5 })
    expect(calcCompanionGaze({ ...SCREEN, pointer: { x: 0, y: 0 } })).toEqual({
      x: -1,
      y: -1,
    })
  })

  it('캐릭터 중앙과 가까운 화면 가장자리도 비례해서 바라본다', () => {
    expect(
      calcCompanionGaze({ ...SCREEN, pointer: { x: 940, y: 740 } }),
    ).toEqual({ x: 0, y: 0 })
    expect(
      calcCompanionGaze({ ...SCREEN, pointer: { x: 970, y: 770 } }),
    ).toEqual({ x: 0.5, y: 0.5 })
    expect(
      calcCompanionGaze({ ...SCREEN, pointer: { x: 1000, y: 800 } }),
    ).toEqual({ x: 1, y: 1 })
  })

  it('화면 밖이나 크기가 없는 영역에서도 시선 범위를 넘지 않는다', () => {
    expect(
      calcCompanionGaze({ ...SCREEN, pointer: { x: 2000, y: -800 } }),
    ).toEqual({ x: 1, y: -1 })
    expect(
      calcCompanionGaze({
        rectangle: { left: 0, top: 0, width: 0, height: 0 },
        viewport: { width: 0, height: 0 },
        pointer: { x: 0, y: 0 },
      }),
    ).toEqual({ x: 0, y: 0 })
  })
})
