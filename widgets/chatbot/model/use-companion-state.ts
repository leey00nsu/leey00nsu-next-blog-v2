'use client'

import { useEffect, useState } from 'react'
import { useLeeChat } from 'lee-chat-sdk'
import { BLOG_CHAT_COMPANION } from '@/widgets/chatbot/config/companion'
import {
  selectCompanionActivityLabel,
  selectCompanionState,
} from '@/widgets/chatbot/lib/companion-status'

export function useCompanionState() {
  const { chat, isOpen } = useLeeChat()
  const [celebratedRequestIdentifier, setCelebratedRequestIdentifier] =
    useState<string>()
  const { submission, inputValue } = chat
  const showCompletionReaction =
    submission.status === 'completed' &&
    Boolean(submission.requestMessageId) &&
    submission.requestMessageId !== celebratedRequestIdentifier

  useEffect(() => {
    if (!showCompletionReaction) return
    const timeout = window.setTimeout(() => {
      setCelebratedRequestIdentifier(submission.requestMessageId)
    }, BLOG_CHAT_COMPANION.COMPLETION_REACTION_MILLISECONDS)
    return () => window.clearTimeout(timeout)
  }, [showCompletionReaction, submission.requestMessageId])

  return {
    state: selectCompanionState({
      submission,
      inputValue,
      isOpen,
      showCompletionReaction,
    }),
    activityLabel: selectCompanionActivityLabel(submission),
  }
}
