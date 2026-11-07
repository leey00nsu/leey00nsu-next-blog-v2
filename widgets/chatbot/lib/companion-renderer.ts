import {
  avatarFrame,
  createAnimator,
  type AvatarMotion,
  type Matrix,
} from 'open-bot-avatar'
import { computePose, hashString } from 'open-bot-avatar/motion'
import { flattenPath, parsePath, type Point } from 'open-bot-avatar/path'
import {
  preparedVolume,
  projectPoint,
  viewBasis,
} from 'open-bot-avatar/geometry'
import {
  BLOG_CHAT_COMPANION,
  CODE_ORANGUTAN_DEFINITION,
} from '@/widgets/chatbot/config/companion'
import type { BlogChatCompanionState } from '@/widgets/chatbot/model/companion'
import { calcCompanionGaze } from '@/widgets/chatbot/lib/companion-gaze'

const RENDERING = {
  SURFACE_LIFT: 0.3,
  EYE_RADIUS: 3,
  MINIMUM_EYE_HEIGHT: 0.48,
  NEUTRAL_EYE_HEIGHT: 16.75,
  HAPPY_EYE_STROKE: 2.7,
} as const

interface CompanionRendererOptions {
  state: BlogChatCompanionState
  pointer?: { x: number; y: number } | null
}

/** One canvas; upstream inferred volume and poses, reference artwork on its surface. */
export function mountCompanionRenderer(
  canvas: HTMLCanvasElement,
  initial: CompanionRendererOptions,
) {
  const context = canvas.getContext('2d')
  if (!context || typeof Path2D === 'undefined') return
  const renderingContext = context
  const animator = createAnimator()
  const { vol: volume } = preparedVolume(
    CODE_ORANGUTAN_DEFINITION,
    BLOG_CHAT_COMPANION.DEPTH,
  )
  const pivot: Point = [
    (volume.bounds.minX + volume.bounds.maxX) / 2,
    (volume.bounds.minY + volume.bounds.maxY) / 2,
  ]
  const artwork = Object.values(BLOG_CHAT_COMPANION.ARTWORK).map((path) =>
    flattenPath(parsePath(path)).map((polygon) =>
      polygon.map(([x, y]) => ({
        x,
        y,
        depth:
          Math.max(...volume.parts.map((part) => part.height(x, y))) +
          RENDERING.SURFACE_LIFT,
      })),
    ),
  )
  const bodyPaths = new Map<string, Path2D>()
  const reducedMotion = globalThis.matchMedia(
    '(prefers-reduced-motion: reduce)',
  )
  const finePointer = globalThis.matchMedia('(pointer: fine)')
  let state = initial.state
  let time = 0
  let lastFrame = 0
  let animationFrame = 0
  let visible = true
  let destroyed = false
  // The outer frame keeps stable bounds while the artwork scales into view.
  const avatarElement = canvas.closest('.blog-chat-avatar') ?? canvas
  let rectangle = avatarElement.getBoundingClientRect()
  let pointer =
    finePointer.matches && !reducedMotion.matches
      ? (initial.pointer ?? null)
      : null
  let pointerTarget: { x: number; y: number } | null = null
  let hasFollowedPointer = false

  function paint(now: number) {
    const elapsed = lastFrame
      ? Math.min(
          BLOG_CHAT_COMPANION.MAXIMUM_FRAME_DELTA_SECONDS,
          (now - lastFrame) / 1000,
        )
      : 0
    if (!reducedMotion.matches) time += elapsed
    lastFrame = now
    const motion: AvatarMotion =
      state === 'happy' ? 'happy' : state === 'thinking' ? 'thinking' : 'idle'
    const target =
      pointerTarget ?? (state === 'attentive' ? { x: 0, y: 0.35 } : null)
    if (pointerTarget && !hasFollowedPointer) {
      // Seed the initial gaze before showing the avatar; ease only later movements.
      animator.step({ now, motion, target: pointerTarget, reducedMotion: true })
      hasFollowedPointer = true
    }
    const step = animator.step({
      now,
      motion,
      target,
      reducedMotion: reducedMotion.matches,
    })
    const options = {
      time,
      motion,
      depth: BLOG_CHAT_COMPANION.DEPTH,
      reducedMotion: reducedMotion.matches,
      gaze: step.gaze,
      motionBlend: step.motionBlend,
    }
    const frame = avatarFrame(CODE_ORANGUTAN_DEFINITION, options)
    const pose = computePose({
      seed: hashString(CODE_ORANGUTAN_DEFINITION.id),
      time,
      motion,
      reducedMotion: reducedMotion.matches,
      gaze: step.gaze,
      blend: step.motionBlend,
    })
    const basis = viewBasis(pose.yaw, pose.pitch)
    renderingContext.setTransform(1, 0, 0, 1, 0, 0)
    renderingContext.clearRect(0, 0, canvas.width, canvas.height)
    const scale = canvas.width / BLOG_CHAT_COMPANION.VIEW_BOX_SIZE
    renderingContext.scale(scale, scale)
    renderingContext.transform(...frame.root)
    for (const shape of frame.shapes) {
      if (shape.kind !== 'slice') continue
      let path = bodyPaths.get(shape.path)
      if (!path) {
        const geometry = frame.paths.find(
          (candidate) => candidate.id === shape.path,
        )
        if (!geometry) continue
        path = new Path2D(geometry.d)
        bodyPaths.set(shape.path, path)
      }
      withMatrix(shape.matrix, () => {
        renderingContext.fillStyle = BLOG_CHAT_COMPANION.COLORS.BODY
        const geometry = frame.paths.find(
          (candidate) => candidate.id === shape.path,
        )
        renderingContext.fill(path, geometry?.evenOdd ? 'evenodd' : 'nonzero')
      })
    }
    for (const [index, polygons] of artwork.entries()) {
      renderingContext.beginPath()
      for (const polygon of polygons) {
        for (const [pointIndex, { x, y, depth }] of polygon.entries()) {
          const [projectedX, projectedY] = projectPoint(
            basis,
            [x, y, depth],
            pivot,
          )
          if (pointIndex === 0) renderingContext.moveTo(projectedX, projectedY)
          else renderingContext.lineTo(projectedX, projectedY)
        }
        renderingContext.closePath()
      }
      renderingContext.fillStyle =
        index === artwork.length - 1
          ? BLOG_CHAT_COMPANION.COLORS.FEATURES
          : BLOG_CHAT_COMPANION.COLORS.FACE
      renderingContext.fill()
    }
    for (const shape of frame.shapes) {
      if (shape.kind !== 'eye') continue
      withMatrix(shape.matrix, () => {
        renderingContext.fillStyle = BLOG_CHAT_COMPANION.COLORS.FEATURES
        renderingContext.strokeStyle = BLOG_CHAT_COMPANION.COLORS.FEATURES
        if (shape.mark.shape === 'arc') {
          renderingContext.lineWidth = RENDERING.HAPPY_EYE_STROKE
          renderingContext.lineCap = 'round'
          renderingContext.stroke(new Path2D(shape.mark.d))
        } else {
          renderingContext.beginPath()
          renderingContext.ellipse(
            shape.mark.x + shape.mark.width / 2,
            shape.mark.y + shape.mark.height / 2,
            RENDERING.EYE_RADIUS,
            Math.max(
              RENDERING.MINIMUM_EYE_HEIGHT,
              RENDERING.EYE_RADIUS *
                Math.min(1, shape.mark.height / RENDERING.NEUTRAL_EYE_HEIGHT),
            ),
            0,
            0,
            Math.PI * 2,
          )
          renderingContext.fill()
        }
      })
    }
    canvas.dataset.ready = 'true'
  }

  function withMatrix(matrix: Matrix, draw: () => void) {
    renderingContext.save()
    renderingContext.transform(...matrix)
    draw()
    renderingContext.restore()
  }

  function tick(now: number) {
    if (destroyed || document.hidden || !visible) {
      animationFrame = 0
      lastFrame = 0
      return
    }
    if (
      reducedMotion.matches ||
      now - lastFrame >= BLOG_CHAT_COMPANION.FRAME_INTERVAL_MILLISECONDS
    )
      paint(now)
    animationFrame = reducedMotion.matches ? 0 : requestAnimationFrame(tick)
  }

  function requestPaint() {
    if (!destroyed && !animationFrame && visible && !document.hidden)
      animationFrame = requestAnimationFrame(tick)
  }
  function handleResize() {
    rectangle = avatarElement.getBoundingClientRect()
    updatePointerTarget()
    const ratio = Math.min(
      window.devicePixelRatio || 1,
      BLOG_CHAT_COMPANION.MAXIMUM_PIXEL_RATIO,
    )
    const pixels = Math.max(1, Math.round(rectangle.width * ratio))
    if (canvas.width !== pixels) {
      canvas.width = pixels
      canvas.height = pixels
    }
    requestPaint()
  }
  function handlePointerMove(event: PointerEvent) {
    if (
      event.pointerType === 'touch' ||
      !finePointer.matches ||
      reducedMotion.matches
    )
      return
    pointer = { x: event.clientX, y: event.clientY }
    updatePointerTarget()
  }
  function updatePointerTarget() {
    pointerTarget = pointer
      ? calcCompanionGaze({
          pointer,
          rectangle,
          viewport: { width: window.innerWidth, height: window.innerHeight },
        })
      : null
  }
  function handlePointerLeave() {
    pointer = null
    pointerTarget = null
  }
  function handleMotionChange() {
    handlePointerLeave()
    lastFrame = 0
    requestPaint()
  }
  const resizeObserver =
    typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(handleResize)
  const intersectionObserver =
    typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting
          requestPaint()
        })
  resizeObserver?.observe(avatarElement)
  intersectionObserver?.observe(avatarElement)
  window.addEventListener('resize', handleResize)
  window.addEventListener('scroll', handleResize, { passive: true })
  globalThis.addEventListener('pointermove', handlePointerMove, {
    passive: true,
  })
  globalThis.addEventListener('pointerover', handlePointerMove, {
    passive: true,
  })
  document.documentElement.addEventListener('pointerleave', handlePointerLeave)
  document.addEventListener('visibilitychange', requestPaint)
  reducedMotion.addEventListener('change', handleMotionChange)
  handleResize()

  return {
    update(next: CompanionRendererOptions) {
      state = next.state
      requestPaint()
    },
    destroy() {
      destroyed = true
      cancelAnimationFrame(animationFrame)
      resizeObserver?.disconnect()
      intersectionObserver?.disconnect()
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('scroll', handleResize)
      globalThis.removeEventListener('pointermove', handlePointerMove)
      globalThis.removeEventListener('pointerover', handlePointerMove)
      document.documentElement.removeEventListener(
        'pointerleave',
        handlePointerLeave,
      )
      document.removeEventListener('visibilitychange', requestPaint)
      reducedMotion.removeEventListener('change', handleMotionChange)
    },
  }
}
