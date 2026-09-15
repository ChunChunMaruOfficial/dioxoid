'use client'

import { useEffect } from 'react'

/**
 * Pages end with the dark footer, but the area a phone reveals when you pull past the end (iOS rubber band)
 * shows the root background — the light site colour. Past the middle of a page that has the dark footer
 * the root turns dark; the page itself keeps its own background on <body>, so nothing visible changes.
 */
export function OverscrollColor() {
  useEffect(() => {
    const root = document.documentElement
    const update = () => {
      const pastMiddle = window.scrollY > (root.scrollHeight - window.innerHeight) / 2
      root.classList.toggle('darkEnd', pastMiddle && document.querySelector('main .closing') !== null)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])
  return null
}
