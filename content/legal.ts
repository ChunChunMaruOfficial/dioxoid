import type { Locale } from './site'

export type LegalSlug = 'privacy' | 'terms' | 'cookies'
export type LegalSection = { heading: string; body: string }
export type LegalPageData = { title: string; effective: string; sections: LegalSection[] }

/**
 * The legal pages as they ship with the site; the CMS copy (collection `legal-pages`) wins where it exists.
 * A paragraph whose lines all start with “— ” renders as a list, so keep that prefix for enumerations.
 */
const effective = { en: 'Effective 2 October 2026', ru: 'Действует с 2 октября 2026 года' }

export const legalEffectiveDate = '2026-10-02T00:00:00.000Z'

export const legalContent: Record<LegalSlug, Record<Locale, LegalPageData>> = {
  privacy: {
    en: { title: 'Privacy policy', effective: effective.en, sections: [
    { heading: 'Who is responsible', body: 'DIOXOID is a digital product studio based at Vera Khoruzhey 6A, office 4A, Minsk 220100, Belarus. We decide how personal data submitted through dioxoid.com is handled, and you can reach us about any of it at hello@dioxoid.com.\n\nThis policy covers this website only. It does not cover data we process for a client under a separate project agreement.' },
    { heading: 'What we receive', body: 'The contact form asks for exactly what we need to reply to a business enquiry:\n\n— your first and last name;\n— your email address;\n— your company and, optionally, your position;\n— your message;\n— whether you ticked the newsletter box;\n— the language version of the site you wrote from.\n\nTogether with the enquiry our server records the IP address it came from and the time it arrived, and keeps ordinary request logs. Our hosting layer also reads a country code to send visitors of the bare domain to the English or Russian version.\n\nWe never ask for identity documents, payment details or special categories of data, so please do not include them in your message. If you email us directly instead of using the form, we handle that message on the same terms.' },
    { heading: 'Why we use it, and on what basis', body: 'Each purpose has its own basis:\n\n— answering you and discussing a possible project — your consent, given when you send the form, and the steps leading up to a contract;\n— the newsletter — a separate consent, the ticked box, which you may withdraw at any time;\n— keeping the site and the form working — our legitimate interest in security: the IP address and the timestamp let us block spam and stop the same address from flooding the form;\n— bookkeeping and replies to lawful requests — our legal obligations.\n\nWe do not use enquiry data for advertising, profiling or automated decisions.' },
    { heading: 'Who else sees it', body: 'Enquiries are read by the DIOXOID team members who answer them. Beyond us, a limited amount of data is processed on our behalf by our hosting and database provider and by the service that delivers our email, each under a contract that allows them to use it only for that service. We do not sell personal data or pass it to advertisers.\n\nThese providers may run servers outside your country, so an enquiry may be stored or transmitted abroad under the safeguards those contracts set out.' },
    { heading: 'How long we keep it', body: 'We keep an enquiry for up to three years after the last message in the thread, which is how long a business conversation may realistically resume, and then delete or anonymise it. Newsletter consent is kept until you withdraw it. Technical logs are kept for a short period — normally no more than 90 days — and then rotated out. If you ask us to erase your data earlier, we do so unless the law requires us to keep a specific record.' },
    { heading: 'Cookies and local storage', body: 'The website needs no cookies to show you a page, and it carries no analytics, advertising or social network trackers.\n\n— The notice at the bottom of the screen stores your “OK” in your browser’s local storage so it is not shown again. It stays on your device and is never sent to us.\n— Session cookies exist only for our own team when they sign in to the admin panel, and for editors previewing an unpublished draft.\n\nThe cookie policy explains this in more detail.' },
    { heading: 'How we protect it', body: 'The site is served over HTTPS, enquiries are stored in a database that is not publicly exposed, and access to them requires a personal account with the rights for it. No transmission over the internet can be guaranteed to be completely secure, so please do not send us confidential material in a first message.' },
    { heading: 'Your rights', body: 'You may ask us to confirm whether we hold your data and to give you a copy, to correct it, to delete it, to stop or restrict a particular use, and to withdraw a consent you gave. Withdrawing consent does not affect what was done while it was in force.\n\nWrite to hello@dioxoid.com with “Personal data” in the subject line. We reply within the period the applicable law sets — normally within fifteen days — and may ask one question to make sure we are answering the right person. If our answer does not satisfy you, you can complain to the supervisory authority: in Belarus the National Personal Data Protection Centre, or the authority of your country of residence in the European Economic Area.' },
    { heading: 'Children', body: 'This website addresses businesses and we do not knowingly collect data about children. If a child has sent us something, write to us and we will delete it.' },
    { heading: 'Changes', body: 'When this policy changes we publish the new version on this page and update the effective date at the top. If a change materially affects you, we will say so on the site rather than leave it to be noticed.' },
    ] },
    ru: { title: 'Политика конфиденциальности', effective: effective.ru, sections: [
    { heading: 'Кто обрабатывает данные', body: 'DIOXOID — студия цифровых продуктов, адрес: ул. Веры Хоружей, 6А, офис 4А, Минск 220100, Беларусь. Мы определяем, как обрабатываются персональные данные, отправленные через dioxoid.com, и готовы ответить на любой вопрос о них по адресу hello@dioxoid.com.\n\nПолитика описывает только этот сайт. Данные, которые мы обрабатываем для клиента по отдельному договору на проект, она не охватывает.' },
    { heading: 'Какие данные мы получаем', body: 'Форма обращения спрашивает ровно то, что нужно для ответа на деловой запрос:\n\n— имя и фамилию;\n— адрес электронной почты;\n— компанию и, по желанию, должность;\n— текст сообщения;\n— отметку о подписке на рассылку, если вы её поставили;\n— языковую версию сайта, с которой вы написали.\n\nВместе с обращением сервер сохраняет IP‑адрес, с которого оно пришло, и время отправки, а также ведёт обычные журналы запросов. Инфраструктура сайта дополнительно считывает код страны, чтобы открыть посетителю домена русскую или английскую версию.\n\nМы не запрашиваем документы, платёжные данные и особые категории данных — не присылайте их в сообщении. Если вы пишете нам на почту напрямую, мы обрабатываем письмо на тех же условиях.' },
    { heading: 'Зачем и на каком основании', body: 'У каждой цели своё основание:\n\n— ответить вам и обсудить возможный проект — ваше согласие, выраженное отправкой формы, и действия перед заключением договора;\n— рассылка — отдельное согласие, та самая отметка в форме, которую можно отозвать в любой момент;\n— работоспособность сайта и формы — наш законный интерес в безопасности: IP‑адрес и время отправки позволяют отсекать спам и не давать одному адресу забивать форму;\n— бухгалтерия и ответы на законные запросы — наши обязанности по закону.\n\nМы не используем данные обращений для рекламы, профилирования и автоматических решений.' },
    { heading: 'Кто ещё видит данные', body: 'Обращения читают сотрудники DIOXOID, которые на них отвечают. Кроме нас ограниченный объём данных обрабатывают по нашему поручению провайдер хостинга и базы данных и сервис доставки почты — каждый по договору, который разрешает использовать данные только для этой услуги. Мы не продаём персональные данные и не передаём их рекламным системам.\n\nСерверы этих провайдеров могут находиться за пределами вашей страны, поэтому обращение может храниться или передаваться за границу с теми гарантиями, которые предусмотрены такими договорами.' },
    { heading: 'Сколько мы храним', body: 'Обращение хранится до трёх лет после последнего письма в переписке — столько деловой разговор реально может возобновиться, — после чего удаляется или обезличивается. Согласие на рассылку действует до отзыва. Технические журналы живут недолго, как правило не более 90 дней, и затем перезаписываются. Если вы попросите удалить данные раньше, мы удалим их, кроме того, что закон требует сохранить.' },
    { heading: 'Cookie и локальное хранение', body: 'Чтобы показать страницу, сайту не нужны cookie: на нём нет аналитики, рекламных трекеров и кнопок социальных сетей.\n\n— Уведомление внизу экрана сохраняет ваше «ОК» в локальном хранилище браузера, чтобы не показываться снова. Эта запись остаётся на вашем устройстве и к нам не передаётся.\n— Сессионные cookie появляются только у нашей команды при входе в административную панель и у редакторов при просмотре неопубликованного черновика.\n\nПодробнее — в политике cookie.' },
    { heading: 'Как мы защищаем данные', body: 'Сайт работает по HTTPS, обращения хранятся в базе данных, закрытой для внешнего доступа, и открыть их можно только из личной учётной записи с соответствующими правами. Полную безопасность передачи данных через интернет гарантировать нельзя, поэтому не отправляйте конфиденциальные материалы в первом же письме.' },
    { heading: 'Ваши права', body: 'Вы можете запросить подтверждение того, что мы обрабатываем ваши данные, и получить их копию, потребовать исправить или удалить их, прекратить или ограничить отдельное использование, а также отозвать данное согласие. Отзыв не затрагивает то, что было сделано, пока согласие действовало.\n\nНапишите на hello@dioxoid.com с темой «Персональные данные». Мы отвечаем в срок, установленный применимым законом, — как правило, в течение пятнадцати дней, — и можем задать один уточняющий вопрос, чтобы убедиться, что отвечаем именно вам. Если ответ вас не устроит, вы вправе обратиться в уполномоченный орган: в Беларуси это Национальный центр защиты персональных данных, в Европейской экономической зоне — надзорный орган вашей страны.' },
    { heading: 'Дети', body: 'Сайт адресован компаниям, и мы осознанно не собираем данные детей. Если нам написал ребёнок, сообщите об этом — мы удалим обращение.' },
    { heading: 'Изменения политики', body: 'Новую редакцию мы публикуем на этой странице и обновляем дату вступления в силу сверху. Если изменение существенно вас касается, мы скажем об этом на сайте, а не оставим это на внимательность читателя.' },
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
    { heading: 'What this site stores', body: 'DIOXOID runs no analytics, advertising or social network trackers, and shows no third‑party embeds that would set cookies on our behalf. Pages render without storing anything at all. The only entries we create are these:\n\n— the choice you make in the notice at the bottom of the screen, kept in your browser’s local storage so the notice is shown once;\n— a session cookie for our own team when they sign in to the admin panel, and a draft‑preview cookie for editors, both strictly necessary for those functions.\n\nNone of these identify you to us or follow you to other websites.' },
    { heading: 'If analytics are ever added', body: 'Should we add measurement later, optional cookies would be set only after you agree to them, this page would list them before they run, and we would configure them for aggregate page and navigation statistics — never for advertising profiles.' },
    { heading: 'Managing what is stored', body: 'You can clear the stored choice, and anything else this site has kept, through your browser settings for dioxoid.com; the notice then appears again on your next visit. Blocking storage entirely does not break the site — the notice simply returns each time. Cookies set by our admin panel disappear when the session ends or you sign out.' },
    ] },
    ru: { title: 'Политика использования cookie', effective: effective.ru, sections: [
    { heading: 'Что сохраняет сайт', body: 'На сайте DIOXOID нет аналитики, рекламных трекеров и кнопок социальных сетей, а также сторонних вставок, которые ставили бы cookie за нас. Страницы открываются, ничего не сохраняя. Единственные записи, которые мы создаём, такие:\n\n— ваш выбор в уведомлении внизу экрана — хранится в локальном хранилище браузера, чтобы уведомление показалось один раз;\n— сессионная cookie нашей команды при входе в административную панель и cookie предпросмотра для редакторов — обе строго необходимы для этих функций.\n\nНичего из этого не идентифицирует вас для нас и не следует за вами на другие сайты.' },
    { heading: 'Если появится аналитика', body: 'Если со временем мы подключим измерение посещаемости, необязательные cookie будут ставиться только после вашего согласия, список появится на этой странице до их включения, а настроим мы их на сводную статистику страниц и переходов — не на рекламные профили.' },
    { heading: 'Как управлять хранением', body: 'Сохранённый выбор и всё остальное, что оставил сайт, можно удалить в настройках браузера для dioxoid.com — тогда при следующем визите уведомление появится снова. Полная блокировка хранения не ломает сайт: уведомление просто будет показываться каждый раз. Cookie административной панели исчезают при завершении сессии или выходе из учётной записи.' },
    ] },
  },
}

/** Meta descriptions, so the legal pages don't share the site-wide one. */
export const legalDescriptions: Record<LegalSlug, Record<Locale, string>> = {
  privacy: {
    en: 'What personal data DIOXOID collects through dioxoid.com and the contact form, why, how long it is kept and how to have it corrected or deleted.',
    ru: 'Какие персональные данные DIOXOID получает через dioxoid.com и форму заявки, зачем, сколько их хранит и как их исправить или удалить.',
  },
  terms: {
    en: 'The terms for using dioxoid.com: what the site content is and is not, who owns it, and how you may quote it.',
    ru: 'Условия использования dioxoid.com: что представляют собой материалы сайта, кому они принадлежат и как их можно цитировать.',
  },
  cookies: {
    en: 'dioxoid.com runs no analytics or ad trackers. What little it stores in your browser, why, and how to clear it.',
    ru: 'На dioxoid.com нет аналитики и рекламных трекеров. Что сайт всё же сохраняет в браузере, зачем и как это удалить.',
  },
}

export const legalSlugs = Object.keys(legalContent) as LegalSlug[]
