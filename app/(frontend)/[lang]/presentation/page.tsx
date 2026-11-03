import type { Metadata } from 'next'

import { ClosingFooter } from '@/components/Footer'
import { Presentation } from '@/components/Presentation'
import { getPresentation } from '@/content/presentation'
import { isLocale } from '@/content/site'
import { getFooter } from '@/lib/cms'
import { pageMetadata, requireLocale } from '@/lib/routing'

import '../../../presentation.scss'

const copy = {
  ru: { eyebrow: '/ Презентация компании /', title: 'Презентация', intro: 'Как мы исследуем производственный процесс, проверяем решение в Proof of Concept и считаем экономический эффект до внедрения.', show: 'Смотреть на весь экран', pdf: 'Скачать PDF', prev: 'Предыдущий слайд', next: 'Следующий слайд', close: 'Закрыть презентацию', cta: 'Обсудить проект', description: 'Презентация Dioxoid Digital: Proof of Concept для производственных предприятий — 7 этапов от исследования процесса до внедрения и расчёта ROI.' },
  en: { eyebrow: '/ Company presentation /', title: 'Presentation', intro: 'How we research a production process, test the solution in a Proof of Concept and calculate the economic effect before rollout.', show: 'View full screen', pdf: 'Download PDF', prev: 'Previous slide', next: 'Next slide', close: 'Close presentation', cta: "Let's talk", description: 'Dioxoid Digital presentation: Proof of Concept for manufacturing companies — 7 stages from process research to rollout and ROI.' },
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  if (!isLocale(lang)) return {}
  return pageMetadata(lang, '/presentation', { title: getPresentation(lang).name, description: copy[lang].description })
}

export default async function PresentationPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: param } = await params
  const lang = await requireLocale(param, `/${param}/presentation`)
  const deck = getPresentation(lang)
  const t = copy[lang]
  const { siteName, email, phone } = await getFooter(lang)
  return (
    <>
      <section className="pageIntro presIntro shell">
        <p className="presEyebrow">{t.eyebrow}</p>
        <h1>{t.title}</h1>
        <span>{t.intro}</span>
      </section>
      <div className="presStage shell">
        <Presentation
          slides={deck.slides}
          tag={deck.tag}
          contacts={{ siteName, email, phone, locale: lang, cta: t.cta }}
          labels={{ show: t.show, pdf: t.pdf, pdfHref: `/presentation/dioxoid-poc-${lang}.pdf`, prev: t.prev, next: t.next, close: t.close }}
        />
      </div>
      <ClosingFooter locale={lang} />
    </>
  )
}
