import { notFound } from 'next/navigation'
import { LegalPage } from '@/components/LegalPage'
import { isLocale } from '@/content/site'

export default async function Terms({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params; if (!isLocale(lang)) notFound()
  const russian = [
    { heading: 'Содержание сайта', body: 'Сайт содержит общую информацию о DIOXOID, наших компетенциях и отдельных проектах. Он не создаёт клиентских отношений, гарантий или обязательного предложения. Условия каждого проекта согласуются отдельно в письменной форме.' },
    { heading: 'Интеллектуальная собственность', body: 'Если не указано иное, дизайн сайта, тексты и оригинальные материалы принадлежат DIOXOID или используются с разрешения. Вы можете ссылаться на публичные страницы и цитировать короткие фрагменты с указанием источника, но не вправе воспроизводить существенную часть материалов без разрешения.' },
    { heading: 'Допустимое использование', body: 'Запрещается вмешиваться в работу сайта, пытаться получить несанкционированный доступ, отправлять незаконные материалы или использовать автоматизированные системы способом, ухудшающим сервис для других посетителей.' },
    { heading: 'Внешние сервисы', body: 'Ссылки на внешние сайты предоставляются для удобства. DIOXOID не отвечает за их содержание, доступность или правила обработки данных.' },
  ]
  return <LegalPage locale={lang} title={lang === 'ru' ? 'Условия использования' : 'Terms of use'} sections={lang === 'ru' ? russian : [
    { heading: 'Website content', body: 'This website provides general information about DIOXOID, our capabilities and selected work. It does not create a client relationship, warranty or binding offer. Project terms are agreed separately in writing.' },
    { heading: 'Intellectual property', body: 'Unless otherwise stated, the website design, writing and original materials belong to DIOXOID or are used with permission. You may link to public pages and quote short excerpts with attribution, but may not reproduce substantial materials without permission.' },
    { heading: 'Acceptable use', body: 'Do not interfere with the website, attempt unauthorized access, submit unlawful material or use automated systems in a way that degrades service for other visitors.' },
    { heading: 'External services', body: 'Links to external websites are provided for convenience. DIOXOID is not responsible for their content, availability or privacy practices.' },
  ]} />
}
