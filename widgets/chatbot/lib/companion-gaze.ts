interface CompanionGazeOptions {
  pointer: { x: number; y: number }
  rectangle: { left: number; top: number; width: number; height: number }
  viewport: { width: number; height: number }
}

/** Normalize each direction from the avatar's center to that viewport edge. */
export function calcCompanionGaze({
  pointer,
  rectangle,
  viewport,
}: CompanionGazeOptions) {
  const centerX = rectangle.left + rectangle.width / 2
  const centerY = rectangle.top + rectangle.height / 2

  function normalize(position: number, center: number, viewportSize: number) {
    const distance = position - center
    const availableDistance = distance < 0 ? center : viewportSize - center
    return Math.max(-1, Math.min(1, distance / Math.max(1, availableDistance)))
  }

  return {
    x: normalize(pointer.x, centerX, viewport.width),
    y: normalize(pointer.y, centerY, viewport.height),
  }
}
