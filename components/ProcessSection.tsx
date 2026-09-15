'use client'

import { useId, useState } from 'react'

import type { ProcessStep } from '@/content/home'
import type { Locale } from '@/content/site'

/**
 * An accordion of steps — “How we work?” on the home page, “Our approach” on a case study: the first step starts
 * open, a second click closes a step (the +/− toggle shows on phones).
 */
export function ProcessSection({ locale, steps, title, label, className = '' }: { locale: Locale; steps: ProcessStep[]; title?: React.ReactNode; label?: string; className?: string }) {
  const [open, setOpen] = useState<number | null>(0)
  const id = useId()
  return (
    <section className={`processAccordion shell ${className}`} aria-label={label || (locale === 'ru' ? 'Как мы работаем' : 'How we work')}>
      <h2>{title || (locale === 'ru' ? <>Как <em>мы</em> работаем?</> : <>How <em>we</em> work?</>)}</h2>
      <div className="processSteps">
        {steps.map((item, index) => {
          const isOpen = open === index
          return (
            <article key={item.number} className={isOpen ? 'processStep isOpen' : 'processStep'}>
              <h3>
                <button type="button" id={`${id}-h${index}`} aria-expanded={isOpen} aria-controls={`${id}-p${index}`} onClick={() => setOpen(isOpen ? null : index)}>
                  <span>{item.number}</span><b>{item.title}</b><i className="processToggle" aria-hidden />
                </button>
              </h3>
              <div className="processStepBody" id={`${id}-p${index}`} role="region" aria-labelledby={`${id}-h${index}`} inert={!isOpen}>
                <div><div className="processStepContent">
                  <p>{item.body}</p>
                  {item.deliverables.length > 0 && <ul>{item.deliverables.map((entry) => <li key={entry}>{entry}</li>)}</ul>}
                </div></div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
