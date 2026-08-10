'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { processSteps } from '@/content/site'
import type { Locale } from '@/content/site'

export function ProcessSection({ locale }: { locale: Locale }) {
  const rootRef = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [arrowEntered, setArrowEntered] = useState(false)
  const arrowEnteredRef = useRef(false)

  const update = useCallback(() => {
    const root = rootRef.current
    if (!root) return
    const rect = root.getBoundingClientRect()
    const travel = Math.max(1, root.offsetHeight - window.innerHeight)
    const progress = Math.min(1, Math.max(0, -rect.top / travel))
    const nextActive = Math.min(processSteps.length - 1, Math.floor(progress * processSteps.length + 0.02))
    if (!arrowEnteredRef.current && rect.top < window.innerHeight) {
      arrowEnteredRef.current = true
      setArrowEntered(true)
    }
    setActive((current) => current === nextActive ? current : nextActive)
  }, [])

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
    const sync = () => setReducedMotion(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  const jumpTo = (index: number) => {
    const root = rootRef.current
    if (!root) return
    const travel = root.offsetHeight - window.innerHeight
    window.scrollTo({ top: root.offsetTop + (travel * index / (processSteps.length - 1)), behavior: 'smooth' })
  }

  const localizedSteps = locale === 'ru' ? processSteps.map((step, index) => ({ ...step, title: ['Исследование и анализ', 'Прототипирование', 'UI/UX-дизайн', 'Разработка', 'Тестирование и QA', 'Запуск и поддержка'][index], body: ['Погружаемся в рынок, аудиторию и конкурентную среду. Каждое дизайн-решение опирается на данные, а не на предположения.', 'Превращаем самые рискованные гипотезы в рабочие сценарии и проверяем основной путь до начала дорогой разработки.', 'Создаём доступную визуальную систему, объединяющую все экраны, состояния и взаимодействия продукта.', 'Дизайн и разработка работают одной командой и выпускают безопасные, проверяемые итерации.', 'Проверяем поведение, доступность, производительность, безопасность и реальные пограничные сценарии.', 'Запускаем с мониторингом, помогаем команде освоить продукт и развиваем его на основе данных.'][index], deliverables: [['Аудит конкурентов и рынка', 'Персоны и карта пути пользователя', 'Синтез интервью', 'Стратегический бриф и дорожная карта'], ['Архитектура и пользовательские потоки', 'Интерактивный прототип', 'Юзабилити-тестирование', 'Проверенные приоритеты'], ['Адаптивный дизайн интерфейса', 'Библиотека компонентов', 'Спецификация анимаций', 'Макеты для разработки'], ['Продакшен-интерфейс и сервисы', 'CMS и интеграции', 'Автоматизация поставки', 'Техническая документация'], ['Автоматические проверки', 'Тесты браузеров и устройств', 'Аудит доступности', 'Отчёт готовности'], ['План запуска', 'Мониторинг и аналитика', 'Стабилизация после релиза', 'План непрерывного развития']][index] })) : processSteps
  const step = localizedSteps[active]
  if (reducedMotion) return <section className="processReduced shell"><h2>{locale === 'ru' ? <>Как мы <em>работаем?</em></> : <>How we <em>work?</em></>}</h2>{localizedSteps.map((item) => <article key={item.number}><strong>{item.number}</strong><div><h3>{item.title}</h3><p>{item.body}</p></div></article>)}</section>
  return (
    <section className="processExperience" ref={rootRef} aria-label={locale === 'ru' ? 'Как мы работаем' : 'How we work'}>
      <div className="processSticky shell">
        <h2 className="processTitle">{locale === 'ru' ? <>Как мы<br /><em>работаем?</em></> : <>How we<br /><em>work?</em></>}</h2>
        <div className={`processArrow${arrowEntered ? ' isEntered' : ''}`} aria-hidden>
          <svg viewBox="0 0 590 180" role="presentation">
            <path className="processArrowLine" d="M576 18 C540 72 468 78 390 73 C258 64 148 77 38 157" />
            <path className="processArrowHead" d="M38 157 L58 151 L47 135 Z" />
          </svg>
        </div>
        <nav className="processNav" aria-label={locale === 'ru' ? 'Этапы работы' : 'Process steps'}>
          {localizedSteps.map((item, index) => <button type="button" key={item.number} className={index === active ? 'active' : ''} onClick={() => jumpTo(index)}><span>{item.number}</span>{item.title}</button>)}
        </nav>
        <div className="processStage" key={step.number}>
          <strong>{step.number}</strong>
          <h3>{step.title}</h3>
          <p>{step.body}</p>
          <ul>{step.deliverables.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
        <p className="processCount"><b>{step.number}</b> / 06</p>
      </div>
    </section>
  )
}
