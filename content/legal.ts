import type { Locale } from './site'

export type LegalSlug = 'privacy' | 'terms' | 'cookies'
export type LegalSection = { heading: string; body: string }
export type LegalPageData = { title: string; effective: string; sections: LegalSection[] }

const effective = { en: 'Effective 9 August 2026', ru: 'Действует с 9 августа 2026 года' }

export const legalContent: Record<LegalSlug, Record<Locale, LegalPageData>> = {
  privacy: {
    en: { title: 'Privacy policy', effective: effective.en, sections: [
    { heading: 'Information we receive', body: 'When you contact DIOXOID, we receive the information you provide in the form, including your name, email address, company, role and message. We also receive ordinary technical request data needed to keep the website secure and reliable.' },
    { heading: 'How we use it', body: 'We use enquiry information to respond, assess a potential engagement and maintain a record of business correspondence. Newsletter messages are sent only when you explicitly opt in, and you may withdraw that choice at any time.' },
    { heading: 'Retention and sharing', body: 'We retain business enquiries only as long as reasonably necessary for communication, legal obligations and security. We do not sell personal information. Infrastructure and email providers process limited data on our behalf under appropriate contractual safeguards.' },
    { heading: 'Your choices', body: 'You may request access, correction or deletion of your personal information by emailing hello@dioxoid.com. We will verify and respond to eligible requests within the period required by applicable law.' },
    ] },
    ru: { title: 'Политика конфиденциальности', effective: effective.ru, sections: [
    { heading: 'Какие данные мы получаем', body: 'Когда вы обращаетесь в DIOXOID, мы получаем данные из формы: имя, адрес электронной почты, компанию, должность и сообщение. Мы также обрабатываем стандартные технические данные запроса, необходимые для безопасности и стабильной работы сайта.' },
    { heading: 'Как мы используем данные', body: 'Мы используем информацию из обращения, чтобы ответить вам, оценить возможный проект и сохранить историю деловой переписки. Рассылка отправляется только после явного согласия, которое можно отозвать в любое время.' },
    { heading: 'Хранение и передача', body: 'Мы храним деловые обращения только столько, сколько разумно необходимо для коммуникации, выполнения юридических обязанностей и обеспечения безопасности. Мы не продаём персональные данные. Поставщики инфраструктуры и электронной почты обрабатывают ограниченный объём данных от нашего имени на основании соответствующих договоров.' },
    { heading: 'Ваши права', body: 'Вы можете запросить доступ, исправление или удаление персональных данных по адресу hello@dioxoid.com. Мы проверим запрос и ответим в срок, установленный применимым законодательством.' },
    ] },
  },
  terms: {
    en: { title: 'Terms of use', effective: effective.en, sections: [
    { heading: 'Website content', body: 'This website provides general information about DIOXOID, our capabilities and selected work. It does not create a client relationship, warranty or binding offer. Project terms are agreed separately in writing.' },
    { heading: 'Intellectual property', body: 'Unless otherwise stated, the website design, writing and original materials belong to DIOXOID or are used with permission. You may link to public pages and quote short excerpts with attribution, but may not reproduce substantial materials without permission.' },
    { heading: 'Acceptable use', body: 'Do not interfere with the website, attempt unauthorized access, submit unlawful material or use automated systems in a way that degrades service for other visitors.' },
    { heading: 'External services', body: 'Links to external websites are provided for convenience. DIOXOID is not responsible for their content, availability or privacy practices.' },
    ] },
    ru: { title: 'Условия использования', effective: effective.ru, sections: [
    { heading: 'Содержание сайта', body: 'Сайт содержит общую информацию о DIOXOID, наших компетенциях и отдельных проектах. Он не создаёт клиентских отношений, гарантий или обязательного предложения. Условия каждого проекта согласуются отдельно в письменной форме.' },
    { heading: 'Интеллектуальная собственность', body: 'Если не указано иное, дизайн сайта, тексты и оригинальные материалы принадлежат DIOXOID или используются с разрешения. Вы можете ссылаться на публичные страницы и цитировать короткие фрагменты с указанием источника, но не вправе воспроизводить существенную часть материалов без разрешения.' },
    { heading: 'Допустимое использование', body: 'Запрещается вмешиваться в работу сайта, пытаться получить несанкционированный доступ, отправлять незаконные материалы или использовать автоматизированные системы способом, ухудшающим сервис для других посетителей.' },
    { heading: 'Внешние сервисы', body: 'Ссылки на внешние сайты предоставляются для удобства. DIOXOID не отвечает за их содержание, доступность или правила обработки данных.' },
    ] },
  },
  cookies: {
    en: { title: 'Cookie policy', effective: effective.en, sections: [
    { heading: 'Essential storage', body: 'The website may use strictly necessary storage to protect forms, remember privacy choices and maintain secure administrative sessions. These functions cannot be disabled through a preference panel because the requested service depends on them.' },
    { heading: 'Analytics', body: 'Optional analytics will only be enabled after consent where applicable. We configure analytics to understand aggregate page performance and navigation—not to create advertising profiles.' },
    { heading: 'Managing preferences', body: 'You can withdraw optional consent from the cookie controls when analytics are enabled, and you can remove stored data through your browser settings. Blocking essential storage may prevent some functions from working.' },
    ] },
    ru: { title: 'Политика использования cookie', effective: effective.ru, sections: [
    { heading: 'Необходимое хранение', body: 'Сайт может использовать строго необходимые данные браузера для защиты форм, запоминания настроек конфиденциальности и безопасных административных сессий. Эти функции нельзя отключить через панель предпочтений, поскольку от них зависит работа запрошенного сервиса.' },
    { heading: 'Аналитика', body: 'Необязательная аналитика включается только после согласия, если оно требуется. Мы используем её для понимания совокупной производительности страниц и навигации, а не для создания рекламных профилей.' },
    { heading: 'Управление настройками', body: 'После подключения аналитики вы сможете отозвать необязательное согласие в настройках cookie и удалить сохранённые данные через браузер. Блокировка необходимого хранения может нарушить работу некоторых функций.' },
    ] },
  },
}

export const legalSlugs = Object.keys(legalContent) as LegalSlug[]
