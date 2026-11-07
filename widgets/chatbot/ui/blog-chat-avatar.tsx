'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import { BLOG_CHAT_COMPANION } from '@/widgets/chatbot/config/companion'
import type { BlogChatCompanionState } from '@/widgets/chatbot/model/companion'

interface BlogChatAvatarProps {
  state: BlogChatCompanionState
}

export function BlogChatAvatar({ state }: BlogChatAvatarProps) {
  const canvasReference = useRef<HTMLCanvasElement>(null)
  const stateReference = useRef(state)
  const rendererReference =
    useRef<
      ReturnType<
        typeof import('@/widgets/chatbot/lib/companion-renderer').mountCompanionRenderer
      >
    >(undefined)

  useEffect(() => {
    stateReference.current = state
    rendererReference.current?.update({ state })
  }, [state])

  useEffect(() => {
    let cancelled = false
    let pointer: { x: number; y: number } | null = null
    function handlePointer(event: PointerEvent) {
      if (event.pointerType === 'touch') return
      pointer = { x: event.clientX, y: event.clientY }
    }
    function handlePointerLeave() {
      pointer = null
    }
    function stopPointerCapture() {
      globalThis.removeEventListener('pointermove', handlePointer)
      globalThis.removeEventListener('pointerover', handlePointer)
      document.documentElement.removeEventListener(
        'pointerleave',
        handlePointerLeave,
      )
    }
    function showFallback() {
      if (!cancelled && canvasReference.current)
        canvasReference.current.dataset.ready = 'fallback'
    }
    // Listen before loading the canvas engine so its first frame knows where to look.
    globalThis.addEventListener('pointermove', handlePointer, { passive: true })
    globalThis.addEventListener('pointerover', handlePointer, { passive: true })
    document.documentElement.addEventListener(
      'pointerleave',
      handlePointerLeave,
    )
    void import('@/widgets/chatbot/lib/companion-renderer')
      .then(({ mountCompanionRenderer }) => {
        if (cancelled || !canvasReference.current) return
        rendererReference.current = mountCompanionRenderer(
          canvasReference.current,
          { state: stateReference.current, pointer },
        )
        if (!rendererReference.current) showFallback()
      })
      .catch(() => {
        // Keep the static reference visible if canvas or the optional renderer is unavailable.
        showFallback()
      })
      .finally(stopPointerCapture)
    return () => {
      cancelled = true
      stopPointerCapture()
      rendererReference.current?.destroy()
      rendererReference.current = undefined
    }
  }, [])

  return (
    <span
      aria-hidden="true"
      data-companion-state={state}
      className="blog-chat-avatar relative block size-16 shrink-0 sm:size-[84px]"
    >
      <span className="blog-chat-avatar-artwork absolute inset-0 block">
        <canvas
          ref={canvasReference}
          className="absolute inset-0 block size-full opacity-0 data-[ready=true]:opacity-100"
        />
        <Image
          src={BLOG_CHAT_COMPANION.FALLBACK_IMAGE}
          alt=""
          fill
          sizes="84px"
          className="pointer-events-none object-contain"
        />
      </span>
    </span>
  )
}
