'use client'

import { useEffect, useRef } from 'react'
import { BLOG_CHAT_COMPANION } from '@/widgets/chatbot/config/companion'

export function useCompanionBubbleMotion(statusLabel: string) {
  const bubbleReference = useRef<HTMLSpanElement>(null)
  const previousLabelReference = useRef(statusLabel)

  useEffect(() => {
    const previousLabel = previousLabelReference.current
    previousLabelReference.current = statusLabel

    if (
      previousLabel === statusLabel ||
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    const bubble = bubbleReference.current
    if (!bubble?.animate) return

    const motion = BLOG_CHAT_COMPANION.BUBBLE_UPDATE_MOTION
    const animation = bubble.animate(
      [
        {
          opacity: 0,
          transform: `translateY(${motion.OFFSET_Y_PIXELS}px) scale(${motion.INITIAL_SCALE})`,
        },
        { opacity: 1, transform: 'translateY(0) scale(1)' },
      ],
      { duration: motion.DURATION_MILLISECONDS, easing: motion.EASING },
    )

    return () => animation.cancel()
  }, [statusLabel])

  return bubbleReference
}
