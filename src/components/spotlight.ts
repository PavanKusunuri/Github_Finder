import type { PointerEvent } from 'react'

/** Tracks the pointer so CSS can draw a soft light under it on `.spot` elements. */
export function spotlight(event: PointerEvent<HTMLElement>) {
  const element = event.currentTarget
  const box = element.getBoundingClientRect()
  element.style.setProperty('--x', `${event.clientX - box.left}px`)
  element.style.setProperty('--y', `${event.clientY - box.top}px`)
}
