'use client'

import { useEffect } from 'react'

// Share of the remaining distance covered per 60fps frame; lower glides longer.
const EASE = 0.1

/** Is there an element under the pointer that should scroll itself (menu overlay, textarea…)? */
function scrollsItself(target: EventTarget | null, deltaY: number) {
  for (let node = target instanceof Element ? target : null; node && node !== document.body; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node)
    if (!/(auto|scroll)/.test(overflowY) || node.scrollHeight <= node.clientHeight) continue
    if (deltaY < 0 ? node.scrollTop > 0 : node.scrollTop + node.clientHeight < node.scrollHeight - 1) return true
  }
  return false
}

/**
 * Inertial page scrolling for mouse wheels and trackpads: the wheel sets a target and the page
 * eases towards it. Touch, keyboard, scrollbar and anchor scrolling stay native, and nothing
 * changes for visitors who prefer reduced motion. Scroll-driven CSS animations keep working
 * because the window itself still scrolls.
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let current = window.scrollY
    let target = current
    let frame = 0
    let last = 0

    const stop = () => { cancelAnimationFrame(frame); frame = 0 }
    const tick = (time: number) => {
      const elapsed = last ? Math.min(time - last, 64) : 16.7
      last = time
      current += (target - current) * (1 - Math.pow(1 - EASE, elapsed / 16.7))
      if (Math.abs(target - current) < 0.5) current = target
      window.scrollTo({ top: current, behavior: 'instant' })
      frame = current === target ? 0 : requestAnimationFrame(tick)
    }

    const onWheel = (event: WheelEvent) => {
      if (reduced.matches || event.ctrlKey || event.defaultPrevented) return
      if (document.body.dataset.menuOpen === 'true') return
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      const deltaY = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1)
      if (scrollsItself(event.target, deltaY)) return
      event.preventDefault()
      if (!frame) { current = window.scrollY; target = current; last = 0 }
      const max = document.documentElement.scrollHeight - window.innerHeight
      target = Math.max(0, Math.min(max, target + deltaY))
      if (!frame) frame = requestAnimationFrame(tick)
    }

    // Something else moved the page (scrollbar drag, keyboard, anchor, route change): let it win.
    const onScroll = () => { if (frame && Math.abs(window.scrollY - current) > 2) stop() }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      stop()
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])
  return null
}
