'use client'

import { Children, useCallback, useEffect, useRef, useState } from 'react'

type Labels = { show: string; pdf: string; pdfHref: string; prev: string; next: string; close: string }

/** The slides as a scrolling page, plus a full-screen show: one slide at a time, arrows / space / swipe / Esc. */
export function PresentationDeck({ labels, children }: { labels: Labels; children: React.ReactNode }) {
  const deck = useRef<HTMLDivElement>(null)
  const total = Children.count(children)
  const [current, setCurrent] = useState<number | null>(null)
  const go = useCallback((step: number) => setCurrent((index) => (index === null ? index : Math.min(total - 1, Math.max(0, index + step)))), [total])

  const close = useCallback(() => {
    setCurrent((index) => {
      // Back on the page, keep the slide the show ended on in view.
      if (index !== null) requestAnimationFrame(() => document.getElementById(`slide-${index + 1}`)?.scrollIntoView({ block: 'center' }))
      return null
    })
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
  }, [])

  const open = () => {
    // Start from the slide nearest the middle of the screen.
    const frames = [...(deck.current?.querySelectorAll<HTMLElement>('.slFrame') || [])]
    const middle = window.innerHeight / 2
    const nearest = frames.reduce((best, frame, index) => {
      const rect = frame.getBoundingClientRect()
      return Math.abs(rect.top + rect.height / 2 - middle) < best.distance ? { index, distance: Math.abs(rect.top + rect.height / 2 - middle) } : best
    }, { index: 0, distance: Infinity })
    setCurrent(frames[nearest.index]?.getBoundingClientRect().bottom < 0 ? 0 : nearest.index)
    void deck.current?.requestFullscreen?.().catch(() => {})
  }

  useEffect(() => {
    if (current === null) return
    const onKey = (event: KeyboardEvent) => {
      if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(event.key)) { event.preventDefault(); go(1) }
      else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(event.key)) { event.preventDefault(); go(-1) }
      else if (event.key === 'Home') setCurrent(0)
      else if (event.key === 'End') setCurrent(total - 1)
      else if (event.key === 'Escape') close()
    }
    // Leaving full screen with the browser's own Esc ends the show too.
    const onFullscreen = () => { if (!document.fullscreenElement) close() }
    document.addEventListener('keydown', onKey)
    document.addEventListener('fullscreenchange', onFullscreen)
    document.body.dataset.menuOpen = 'true'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('fullscreenchange', onFullscreen)
      delete document.body.dataset.menuOpen
    }
  }, [current, go, close, total])

  const touch = useRef<number | null>(null)
  const showing = current !== null

  return (
    <>
      <div className="presActions">
        <button type="button" className="button buttonDark" onClick={open}>{labels.show}</button>
        <a className="button buttonOutline" href={labels.pdfHref} download>{labels.pdf}</a>
      </div>
      <div
        ref={deck}
        className={`deck${showing ? ' isShow' : ''}`}
        style={showing ? { '--current': current } as React.CSSProperties : undefined}
        onTouchStart={showing ? (event) => { touch.current = event.touches[0].clientX } : undefined}
        onTouchEnd={showing ? (event) => {
          if (touch.current === null) return
          const dx = event.changedTouches[0].clientX - touch.current
          touch.current = null
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
        } : undefined}
      >
        {Children.map(children, (child, index) => <div className={`deckItem${index === current ? ' isCurrent' : ''}`} aria-hidden={showing && index !== current ? true : undefined}>{child}</div>)}
        {showing && (
          <div className="deckControls">
            <button type="button" onClick={() => go(-1)} disabled={current === 0} aria-label={labels.prev}>←</button>
            <span>{current + 1} / {total}</span>
            <button type="button" onClick={() => go(1)} disabled={current === total - 1} aria-label={labels.next}>→</button>
            <button type="button" className="deckClose" onClick={close} aria-label={labels.close}>×</button>
          </div>
        )}
      </div>
    </>
  )
}
