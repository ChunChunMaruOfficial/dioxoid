import { notFound } from 'next/navigation'
import { LegalPage } from '@/components/LegalPage'
import { isLocale } from '@/content/site'

export default async function Cookies({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params; if (!isLocale(lang)) notFound()
  const russian = [
    { heading: 'Необходимое хранение', body: 'Сайт может использовать строго необходимые данные браузера для защиты форм, запоминания настроек конфиденциальности и безопасных административных сессий. Эти функции нельзя отключить через панель предпочтений, поскольку от них зависит работа запрошенного сервиса.' },
    { heading: 'Аналитика', body: 'Необязательная аналитика включается только после согласия, если оно требуется. Мы используем её для понимания совокупной производительности страниц и навигации, а не для создания рекламных профилей.' },
    { heading: 'Управление настройками', body: 'После подключения аналитики вы сможете отозвать необязательное согласие в настройках cookie и удалить сохранённые данные через браузер. Блокировка необходимого хранения может нарушить работу некоторых функций.' },
  ]
  return <LegalPage locale={lang} title={lang === 'ru' ? 'Политика использования cookie' : 'Cookie policy'} sections={lang === 'ru' ? russian : [
    { heading: 'Essential storage', body: 'The website may use strictly necessary storage to protect forms, remember privacy choices and maintain secure administrative sessions. These functions cannot be disabled through a preference panel because the requested service depends on them.' },
    { heading: 'Analytics', body: 'Optional analytics will only be enabled after consent where applicable. We configure analytics to understand aggregate page performance and navigation—not to create advertising profiles.' },
    { heading: 'Managing preferences', body: 'You can withdraw optional consent from the cookie controls when analytics are enabled, and you can remove stored data through your browser settings. Blocking essential storage may prevent some functions from working.' },
  ]} />
}
