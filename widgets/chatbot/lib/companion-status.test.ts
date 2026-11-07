import { describe, expect, it } from 'vitest'
import type { ChatSubmissionState } from 'lee-chat-sdk'
import {
  selectCompanionActivityLabel,
  selectCompanionState,
} from '@/widgets/chatbot/lib/companion-status'

function submission(
  status: ChatSubmissionState['status'],
): ChatSubmissionState {
  return { status, activity: { status: 'active', steps: [], references: [] } }
}

describe('실제 요청과 연결된 동반자 상태', () => {
  it('닫힌 상태에서도 요청 처리와 실패를 반영한다', () => {
    expect(
      selectCompanionState({
        submission: submission('submitting'),
        inputValue: '',
        isOpen: false,
        showCompletionReaction: false,
      }),
    ).toBe('thinking')
    expect(
      selectCompanionState({
        submission: submission('failed'),
        inputValue: '',
        isOpen: false,
        showCompletionReaction: false,
      }),
    ).toBe('error')
  })
  it('완료 반응이 끝나면 대기로 돌아오고 입력할 때만 주의를 기울인다', () => {
    expect(
      selectCompanionState({
        submission: submission('completed'),
        inputValue: '',
        isOpen: true,
        showCompletionReaction: true,
      }),
    ).toBe('happy')
    expect(
      selectCompanionState({
        submission: submission('completed'),
        inputValue: '',
        isOpen: true,
        showCompletionReaction: false,
      }),
    ).toBe('idle')
    expect(
      selectCompanionState({
        submission: submission('idle'),
        inputValue: '질문',
        isOpen: true,
        showCompletionReaction: false,
      }),
    ).toBe('attentive')
    expect(
      selectCompanionState({
        submission: submission('idle'),
        inputValue: '질문',
        isOpen: false,
        showCompletionReaction: false,
      }),
    ).toBe('idle')
  })
  it('서버의 최신 활성 단계만 표시하고 완료 뒤에는 남기지 않는다', () => {
    const active = submission('submitting')
    active.activity.steps = [
      { id: 'search', label: '관련 글을 검색하고 있어요', status: 'completed' },
      { id: 'answer', label: '답변을 작성하고 있어요', status: 'active' },
    ]
    expect(selectCompanionActivityLabel(active)).toBe('답변을 작성하고 있어요')
    expect(
      selectCompanionActivityLabel({ ...active, status: 'completed' }),
    ).toBeUndefined()
  })
})
