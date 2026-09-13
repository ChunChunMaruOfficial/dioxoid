'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import type { CaseStudy, Locale } from '@/content/site'

export function CaseApproach({ steps, locale }: { steps: CaseStudy['approach']; locale: Locale }) {
  const rootRef = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const [stacked, setStacked] = useState(false)

  const update = useCallback(() => {
    const root = rootRef.current
    if (!root) return
    const rect = root.getBoundingClientRect()
    const travel = Math.max(1, root.offsetHeight - window.innerHeight)
    const progress = Math.min(1, Math.max(0, -rect.top / travel))
    const next = Math.min(steps.length - 1, Math.floor(progress * steps.length + 0.02))
    setActive((current) => current === next ? current : next)
  }, [steps.length])

  useEffect(() => {
    let frame = 0
    const onScroll = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll) }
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
    window.scrollTo({ top: root.offsetTop + travel * index / Math.max(1, steps.length - 1), behavior: 'smooth' })
  }

  const step = steps[Math.min(active, steps.length - 1)]
  if (!step) return null
  if (stacked) return <section className="caseApproachReduced shell"><h2>{locale === 'ru' ? <>Наш <em>подход</em></> : <>Our <em>approach</em></>}</h2>{steps.map((item) => <article key={item.number}><strong>{item.number}</strong><div><h3>{item.title}</h3><p>{item.body}</p>{!!item.deliverables?.length && <ul>{item.deliverables.map((entry) => <li key={entry}>{entry}</li>)}</ul>}</div></article>)}</section>
  return <section className="caseApproach" ref={rootRef} style={{ '--steps': steps.length } as React.CSSProperties}>
    <div className="caseApproachSticky shell">
      <h2 className="caseApproachTitle">{locale === 'ru' ? <>Наш <em>подход</em></> : <>Our <em>approach</em></>}</h2>
      <nav className="caseApproachNav" aria-label={locale === 'ru' ? 'Этапы работы над проектом' : 'Case study approach steps'}>{steps.map((item, index) => <button key={item.number} type="button" className={active === index ? 'active' : ''} onClick={() => jumpTo(index)}><span>{item.number}</span>{item.title}</button>)}</nav>
      <article className="caseApproachStage" key={step.number}>
        <strong>{step.number}</strong>
        <h3>{step.title}</h3>
        <p>{step.body}</p>
        {!!step.deliverables?.length && <ul>{step.deliverables.map((item) => <li key={item}>{item}</li>)}</ul>}
      </article>
      <p className="caseApproachCount"><b>{step.number}</b> / {String(steps.length).padStart(2, '0')}</p>
    </div>
  </section>
}
