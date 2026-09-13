'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import type { ProcessStep } from '@/content/home'
import type { Locale } from '@/content/site'

export function ProcessSection({ locale, steps }: { locale: Locale; steps: ProcessStep[] }) {
  const rootRef = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const [stacked, setStacked] = useState(false)

  const update = useCallback(() => {
    const root = rootRef.current
    if (!root) return
    const rect = root.getBoundingClientRect()
    const travel = Math.max(1, root.offsetHeight - window.innerHeight)
    const progress = Math.min(1, Math.max(0, -rect.top / travel))
    const nextActive = Math.min(steps.length - 1, Math.floor(progress * steps.length + 0.02))
    setActive((current) => current === nextActive ? current : nextActive)
  }, [steps.length])

  useEffect(() => {
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [update])

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setStacked(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  const jumpTo = (index: number) => {
    const root = rootRef.current
    if (!root) return
    const travel = root.offsetHeight - window.innerHeight
    window.scrollTo({ top: root.offsetTop + (travel * index / Math.max(1, steps.length - 1)), behavior: 'smooth' })
  }

  const step = steps[Math.min(active, steps.length - 1)]
  if (stacked) return <section className="processReduced shell" aria-label={locale === 'ru' ? 'Как мы работаем' : 'How we work'}><h2>{locale === 'ru' ? <>Как мы <em>работаем?</em></> : <>How we <em>work?</em></>}</h2>{steps.map((item) => <article key={item.number}><strong>{item.number}</strong><div><h3>{item.title}</h3><p>{item.body}</p>{!!item.deliverables?.length && <ul>{item.deliverables.map((entry) => <li key={entry}>{entry}</li>)}</ul>}</div></article>)}</section>
  return (
    <section className="processExperience" ref={rootRef} style={{ '--steps': steps.length } as React.CSSProperties} aria-label={locale === 'ru' ? 'Как мы работаем' : 'How we work'}>
      <div className="processSticky shell">
        <h2 className="processTitle">{locale === 'ru' ? <>Как мы<br /><em>работаем?</em></> : <>How we<br /><em>work?</em></>}</h2>
        <nav className="processNav" aria-label={locale === 'ru' ? 'Этапы работы' : 'Process steps'}>
          {steps.map((item, index) => <button type="button" key={item.number} className={index === active ? 'active' : ''} onClick={() => jumpTo(index)}><span>{item.number}</span>{item.title}</button>)}
        </nav>
        <div className="processStage" key={step.number}>
          <strong>{step.number}</strong>
          <h3>{step.title}</h3>
          <p>{step.body}</p>
          {step.deliverables.length > 0 && <ul>{step.deliverables.map((item) => <li key={item}>{item}</li>)}</ul>}
        </div>
        <p className="processCount"><b>{step.number}</b> / {String(steps.length).padStart(2, '0')}</p>
      </div>
    </section>
  )
}
