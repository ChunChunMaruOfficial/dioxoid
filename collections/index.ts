import type { CollectionBeforeChangeHook, CollectionConfig, FieldAccess, FieldHook } from 'payload'

import { withStoredFiles } from './mediaStore'
import { adminFieldOnly, adminOnly, anyone, authenticated, editorial, groups, publishedOrAuthenticated, revalidateHooks, seoTab, slug, t } from './shared'

const signedIn: FieldAccess = ({ req: { user } }) => Boolean(user)
const origin = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

/** Draft preview goes through /preview, which checks the editor's Payload session — no secret in the URL. */
const previewURL = (collection: 'cases' | 'articles', slugValue: unknown, locale?: string) => {
  const params = new URLSearchParams({ collection, locale: locale || 'en' })
  if (typeof slugValue === 'string' && slugValue) params.set('slug', slugValue)
  return `${origin}/preview?${params}`
}

const half = (width = '50%') => ({ width })

export const Users: CollectionConfig = {
  slug: 'users', auth: true,
  labels: { singular: t('User', 'Пользователь'), plural: t('Users', 'Пользователи') },
  admin: { useAsTitle: 'email', group: groups.admin, defaultColumns: ['name', 'email', 'role'] },
  access: {
    read: ({ req: { user } }) => (user as { role?: string } | null)?.role === 'admin' ? true : user ? { id: { equals: user.id } } : false,
    create: adminOnly,
    update: ({ req: { user }, id }) => Boolean(user && ((user as { role?: string }).role === 'admin' || user.id === id)),
    delete: adminOnly,
  },
  hooks: {
    beforeChange: [async ({ data, operation, req }) => {
      // The very first account bootstraps the CMS and must be able to manage everything else.
      if (operation === 'create' && (await req.payload.count({ collection: 'users', req })).totalDocs === 0) data.role = 'admin'
      return data
    }],
  },
  fields: [
    { name: 'name', type: 'text', required: true, label: t('Name', 'Имя') },
    {
      name: 'role', type: 'select', required: true, defaultValue: 'editor', saveToJWT: true, label: t('Role', 'Роль'),
      options: [
        { label: t('Admin — everything, including users', 'Админ — всё, включая пользователей'), value: 'admin' },
        { label: t('Editor — all content', 'Редактор — весь контент'), value: 'editor' },
        { label: t('Author — articles and media', 'Автор — статьи и медиа'), value: 'author' },
      ],
      // Only admins may grant roles; otherwise any editor could promote themselves.
      access: { create: adminFieldOnly, update: adminFieldOnly },
    },
  ],
}

/** "team-photo_final-2.png" → "Team photo final 2" */
const altFromFilename: CollectionBeforeChangeHook = ({ data, req }) => {
  if (!data.alt && req.file?.name) data.alt = req.file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^./, (char: string) => char.toUpperCase())
  return data
}

export const Media: CollectionConfig = withStoredFiles({
  slug: 'media',
  labels: { singular: t('Media', 'Файл'), plural: t('Media', 'Медиа') },
  admin: { group: groups.content, defaultColumns: ['filename', 'alt', 'updatedAt'] },
  access: { read: anyone, create: authenticated, update: authenticated, delete: editorial },
  hooks: { ...revalidateHooks, beforeChange: [altFromFilename] },
  // Files also go to the database, since container filesystems are wiped on redeploy (see mediaStore.ts).
  // No imageSizes: next/image resizes on request. The focal point steers every crop on the site.
  upload: { mimeTypes: ['image/*'], focalPoint: true },
  fields: [
    { name: 'alt', type: 'text', localized: true, label: t('Alt text', 'Описание картинки'), admin: { description: t('For screen readers and search engines. Empty — made from the file name.', 'Для незрячих и поисковиков. Пусто — возьмётся из имени файла.') } },
    { name: 'caption', type: 'text', localized: true, label: t('Caption', 'Подпись'), admin: { description: t('Shown under the image in case-study galleries.', 'Показывается под картинкой в галерее кейса.') } },
  ],
})

export const Categories: CollectionConfig = {
  slug: 'categories', orderable: true,
  labels: { singular: t('Category', 'Категория'), plural: t('Categories', 'Категории') },
  admin: { useAsTitle: 'name', group: groups.directories, defaultColumns: ['name', 'type'], description: t('Filter buttons on /work and /journal. Drag rows to change their order.', 'Кнопки-фильтры на /work и /journal. Порядок меняется перетаскиванием.') },
  access: { read: anyone, create: editorial, update: editorial, delete: adminOnly },
  hooks: revalidateHooks,
  fields: [
    { name: 'name', type: 'text', required: true, localized: true, label: t('Name', 'Название') },
    { name: 'type', type: 'select', required: true, label: t('Used for', 'Для чего'), options: [{ label: t('Case studies', 'Кейсы'), value: 'work' }, { label: t('Articles', 'Статьи'), value: 'journal' }] },
    slug('name'),
  ],
}

export const Services: CollectionConfig = {
  slug: 'services',
  labels: { singular: t('Service', 'Услуга'), plural: t('Services & stack', 'Услуги и стек') },
  admin: { useAsTitle: 'title', group: groups.directories, description: t('Tags under case studies on /work.', 'Метки под кейсами на /work.') },
  access: { read: anyone, create: editorial, update: editorial, delete: adminOnly },
  hooks: revalidateHooks,
  fields: [{ name: 'title', type: 'text', localized: true, required: true, label: t('Name', 'Название') }],
}

export const Authors: CollectionConfig = {
  slug: 'authors',
  labels: { singular: t('Author', 'Автор'), plural: t('Authors', 'Авторы') },
  admin: { useAsTitle: 'name', group: groups.directories, description: t('Signed under articles.', 'Подписи под статьями.') },
  access: { read: anyone, create: editorial, update: editorial, delete: adminOnly },
  hooks: revalidateHooks,
  fields: [
    { name: 'name', type: 'text', required: true, label: t('Name', 'Имя') },
    { name: 'role', type: 'text', localized: true, label: t('Role', 'Должность'), admin: { description: t('E.g. “Product designer, co-founder of DIOXOID”. Shown under articles and on the author page.', 'Например, «Продуктовый дизайнер, сооснователь DIOXOID». Показывается под статьями и на странице автора.') } },
    { name: 'photo', type: 'upload', relationTo: 'media', label: t('Photo', 'Фото') },
    { name: 'bio', type: 'textarea', localized: true, maxLength: 1200, label: t('About the author', 'Об авторе'), admin: { description: t('Experience, projects, what they write about. Search engines and AI assistants use this to judge expertise.', 'Опыт, проекты, о чём пишет. Поисковики и ИИ-ассистенты оценивают по этому экспертность.') } },
    {
      name: 'links', type: 'array', label: t('Profiles', 'Профили'), labels: { singular: t('Link', 'Ссылка'), plural: t('Links', 'Ссылки') }, admin: { initCollapsed: true, description: t('LinkedIn, Habr, GitHub, Telegram, Behance — public profiles that confirm the person.', 'LinkedIn, Habr, GitHub, Telegram, Behance — публичные профили, подтверждающие человека.') },
      fields: [{ type: 'row', fields: [{ name: 'label', type: 'text', required: true, label: t('Name', 'Название'), admin: half() }, { name: 'url', type: 'text', required: true, label: 'URL', admin: half() }] }],
    },
    slug('name'),
  ],
}

export const Cases: CollectionConfig = {
  slug: 'cases', orderable: true,
  labels: { singular: t('Case study', 'Кейс'), plural: t('Case studies', 'Кейсы') },
  admin: {
    useAsTitle: 'client', group: groups.content, defaultColumns: ['client', 'title', 'industry', 'featured', '_status'],
    description: t('Drag rows to reorder /work. Cases marked “On the home page” are shown there in this order.', 'Порядок на /work меняется перетаскиванием. Кейсы с галочкой «На главной» показываются там в этом же порядке.'),
    preview: (doc, { locale }) => previewURL('cases', doc.slug, locale),
    livePreview: { url: ({ data, locale }) => previewURL('cases', data.slug, locale?.code) },
  },
  versions: { drafts: { schedulePublish: true, autosave: { interval: 1500 } }, maxPerDoc: 30 },
  access: { read: publishedOrAuthenticated, create: editorial, update: editorial, delete: adminOnly },
  hooks: revalidateHooks,
  fields: [
    {
      type: 'tabs', tabs: [
        {
          label: t('Card', 'Карточка'), description: t('How the case appears on the home page and on /work.', 'Как кейс выглядит на главной и на /work.'), fields: [
            { type: 'row', fields: [
              { name: 'client', type: 'text', required: true, label: t('Client', 'Клиент'), admin: { ...half('40%'), description: t('Case page title, /work list, “Next project”.', 'Заголовок страницы кейса, список /work, «Следующий проект».') } },
              { name: 'industry', type: 'relationship', relationTo: 'categories', required: true, label: t('Category', 'Категория'), filterOptions: { type: { equals: 'work' } }, admin: half('35%') },
              { name: 'year', type: 'number', required: true, label: t('Year', 'Год'), admin: half('25%') },
            ] },
            { name: 'title', type: 'text', localized: true, required: true, label: t('Card headline', 'Заголовок карточки'), admin: { description: t('e.g. “Payment infrastructure redesign”.', 'Например, «Редизайн платёжной инфраструктуры».') } },
            { name: 'summary', type: 'textarea', localized: true, required: true, label: t('Card text', 'Текст карточки'), admin: { description: t('One or two sentences under the headline.', 'Одно-два предложения под заголовком.') } },
            { name: 'services', type: 'relationship', relationTo: 'services', hasMany: true, label: t('Services & stack', 'Услуги и стек') },
          ],
        },
        {
          label: t('Case page', 'Страница кейса'), fields: [
            { name: 'overview', type: 'textarea', localized: true, label: t('Intro', 'Вступление'), admin: { description: t('Paragraph under the big title.', 'Абзац под большим заголовком.') } },
            { type: 'row', fields: [
              { name: 'clientName', type: 'text', label: t('Client, full name', 'Клиент полностью'), admin: { ...half('25%'), description: t('e.g. “FinBridge Corp”. Empty — not shown.', 'Например, «FinBridge Corp». Пусто — не показывается.') } },
              { name: 'role', type: 'text', localized: true, label: t('Our role', 'Наша роль'), admin: { ...half('25%'), description: t('Not shown by the current design.', 'В текущем дизайне не выводится.') } },
              { name: 'timeline', type: 'text', localized: true, label: t('Timeline', 'Сроки'), admin: half('25%') },
              { name: 'stack', type: 'text', label: t('Stack', 'Стек'), admin: half('25%') },
            ] },
            {
              name: 'projectUrl', type: 'text', label: t('Project website', 'Сайт проекта'),
              validate: (value: unknown, { req }: { req: { i18n?: { language?: string } } }) => !value || /^https?:\/\/\S+$/i.test(String(value)) || (req.i18n?.language === 'en' ? 'A full address starting with https://' : 'Полный адрес, начиная с https://'),
              admin: { placeholder: 'https://', description: t('The “Visit website” button under the intro. Empty — no button.', 'Кнопка «Открыть сайт» под вступлением. Пусто — кнопки нет.') },
            },
            { name: 'challengeLead', type: 'text', localized: true, label: t('Challenge — lead', 'Задача — главная мысль'), admin: { description: t('Bold sentence that opens “The challenge”.', 'Жирная фраза в начале блока «Задача».') } },
            { name: 'challengeText', type: 'textarea', localized: true, label: t('Challenge — text', 'Задача — текст'), admin: { rows: 8, description: t('Separate paragraphs with an empty line.', 'Абзацы разделяйте пустой строкой.') } },
            {
              name: 'approach', type: 'array', localized: true, label: t('Our approach', 'Наш подход'), labels: { singular: t('Step', 'Этап'), plural: t('Steps', 'Этапы') },
              admin: { description: t('Numbers are added automatically.', 'Номера проставляются автоматически.'), initCollapsed: true, components: { RowLabel: '@/components/admin/RowLabel#TitleRowLabel' } },
              fields: [
                { name: 'title', type: 'text', required: true, label: t('Title', 'Название') },
                { name: 'body', type: 'textarea', required: true, label: t('Text', 'Текст') },
                { name: 'deliverables', type: 'array', label: t('Deliverables', 'Результаты этапа'), labels: { singular: t('Deliverable', 'Результат'), plural: t('Deliverables', 'Результаты') }, fields: [{ name: 'text', type: 'text', required: true, label: false }] },
              ],
            },
            {
              name: 'results', type: 'array', localized: true, label: t('Results', 'Результаты'), labels: { singular: t('Result', 'Результат'), plural: t('Results', 'Результаты') },
              fields: [{ type: 'row', fields: [
                { name: 'value', type: 'text', required: true, label: t('Figure', 'Цифра'), admin: { ...half('30%'), placeholder: '3×' } },
                { name: 'label', type: 'text', required: true, label: t('Caption', 'Подпись'), admin: { ...half('70%'), placeholder: 'faster checkout' } },
              ] }],
            },
          ],
        },
        {
          label: t('Images', 'Картинки'), fields: [
            { name: 'coverImage', type: 'upload', relationTo: 'media', required: true, label: t('Cover', 'Обложка'), admin: { description: t('Home-page card. Also used below when those are empty.', 'Карточка на главной. Подставляется и в поля ниже, если они пустые.') } },
            { type: 'row', fields: [
              { name: 'heroImage', type: 'upload', relationTo: 'media', label: t('Case page header', 'Шапка страницы кейса'), admin: half() },
              { name: 'listingImage', type: 'upload', relationTo: 'media', label: t('Card on /work', 'Карточка на /work'), admin: half() },
            ] },
            {
              name: 'gallery', type: 'array', label: t('Gallery', 'Галерея'), labels: { singular: t('Image', 'Картинка'), plural: t('Images', 'Картинки') },
              admin: { description: t('Captions are edited on the image itself (Media).', 'Подпись редактируется в самой картинке (раздел «Медиа»).') },
              fields: [{ type: 'row', fields: [
                { name: 'image', type: 'upload', relationTo: 'media', required: true, label: false, admin: half('70%') },
                { name: 'layout', type: 'select', defaultValue: 'wide', label: t('Layout', 'Вид'), admin: half('30%'), options: [{ label: t('Full width', 'Во всю ширину'), value: 'wide' }, { label: t('Portrait, centred', 'Вертикальная, по центру'), value: 'portrait' }] },
              ] }],
            },
          ],
        },
        seoTab,
      ],
    },
    slug(),
    { name: 'featured', type: 'checkbox', defaultValue: false, label: t('On the home page', 'На главной'), admin: { position: 'sidebar', description: t('Only ticked cases are shown there. Like any change, it goes live after “Publish changes”.', 'Там показываются только кейсы с галочкой. Как и любая правка, вступает в силу после «Опубликовать изменения».') } },
  ],
}

/** Reading time (≈200 words a minute), recalculated on every save. */
const readingTime: CollectionBeforeChangeHook = ({ data }) => {
  if (data.content) {
    const words = JSON.stringify(data.content).match(/"text":"([^"]*)"/g)?.join(' ').split(/\s+/).length || 0
    data.readingTime = Math.max(1, Math.round(words / 200))
  }
  return data
}

export const Articles: CollectionConfig = {
  slug: 'articles',
  labels: { singular: t('Article', 'Статья'), plural: t('Articles', 'Статьи') },
  admin: {
    useAsTitle: 'title', group: groups.content, defaultColumns: ['title', 'category', 'publishedAt', '_status'],
    preview: (doc, { locale }) => previewURL('articles', doc.slug, locale),
    livePreview: { url: ({ data, locale }) => previewURL('articles', data.slug, locale?.code) },
  },
  defaultSort: '-publishedAt',
  versions: { drafts: { schedulePublish: true, autosave: { interval: 1500 } }, maxPerDoc: 50 },
  access: { read: publishedOrAuthenticated, create: authenticated, update: authenticated, delete: editorial },
  hooks: { ...revalidateHooks, beforeChange: [readingTime] },
  fields: [
    {
      type: 'tabs', tabs: [
        {
          label: t('Article', 'Статья'), fields: [
            { name: 'title', type: 'text', localized: true, required: true, label: t('Title', 'Заголовок') },
            { name: 'excerpt', type: 'textarea', localized: true, required: true, maxLength: 300, label: t('Lead', 'Подзаголовок'), admin: { description: t('Under the title on the article page and on the /journal card.', 'Под заголовком на странице статьи и в карточке на /journal.') } },
            { name: 'coverImage', type: 'upload', relationTo: 'media', required: true, label: t('Cover', 'Обложка') },
            { name: 'content', type: 'richText', localized: true, required: true, label: t('Text', 'Текст') },
            {
              name: 'sources', type: 'array', label: t('Sources', 'Источники'), labels: { singular: t('Source', 'Источник'), plural: t('Sources', 'Источники') }, admin: { initCollapsed: true },
              fields: [{ type: 'row', fields: [{ name: 'label', type: 'text', required: true, label: t('Name', 'Название'), admin: half() }, { name: 'url', type: 'text', required: true, label: 'URL', admin: half() }] }],
            },
          ],
        },
        {
          label: t('In brief & FAQ', 'Коротко и FAQ'), description: t('Direct answers search engines and AI assistants quote: 3–5 key points above the text and the questions readers ask, with short answers, below it.', 'Прямые ответы, которые цитируют поисковики и ИИ-ассистенты: 3–5 главных тезисов над текстом и вопросы читателей с короткими ответами под ним.'), fields: [
            {
              name: 'takeaways', type: 'array', localized: true, maxRows: 6, label: t('In brief', 'Коротко'), labels: { singular: t('Point', 'Тезис'), plural: t('Points', 'Тезисы') }, admin: { description: t('One complete sentence each, with the numbers and names. Shown as a list right under the lead.', 'По одному законченному предложению с цифрами и названиями. Показываются списком сразу под подзаголовком.') },
              fields: [{ name: 'text', type: 'textarea', required: true, maxLength: 240, label: t('Point', 'Тезис') }],
            },
            {
              name: 'faq', type: 'array', localized: true, maxRows: 10, label: t('Questions and answers', 'Вопросы и ответы'), labels: { singular: t('Question', 'Вопрос'), plural: t('Questions', 'Вопросы') }, admin: { description: t('Questions as people type them into search; answers of 1–3 sentences. Marked up as FAQPage.', 'Вопросы так, как их набирают в поиске; ответы в 1–3 предложения. Размечаются как FAQPage.') },
              fields: [{ name: 'question', type: 'text', required: true, maxLength: 160, label: t('Question', 'Вопрос') }, { name: 'answer', type: 'textarea', required: true, maxLength: 600, label: t('Answer', 'Ответ') }],
            },
          ],
        },
        {
          label: t('Card', 'Карточка'), description: t('Short version for the cards: title and image on the home page and /journal, text on the home page only. Empty fields take the title, lead and cover.', 'Короткая версия для карточек: заголовок и картинка — на главной и /journal, текст — только на главной. Пустые поля берут заголовок, подзаголовок и обложку.'), fields: [
            { name: 'listingTitle', type: 'text', localized: true, label: t('Card title', 'Заголовок карточки') },
            { name: 'listingExcerpt', type: 'textarea', localized: true, maxLength: 300, label: t('Card text', 'Текст карточки') },
            { name: 'listingImage', type: 'upload', relationTo: 'media', label: t('Card image', 'Картинка карточки') },
          ],
        },
        seoTab,
      ],
    },
    slug(),
    { name: 'publishedAt', type: 'date', required: true, defaultValue: () => new Date().toISOString(), label: t('Date', 'Дата'), admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly' } } },
    { name: 'category', type: 'relationship', relationTo: 'categories', required: true, label: t('Category', 'Категория'), filterOptions: { type: { equals: 'journal' } }, admin: { position: 'sidebar' } },
    { name: 'author', type: 'relationship', relationTo: 'authors', required: true, label: t('Author', 'Автор'), admin: { position: 'sidebar' } },
    { name: 'reviewer', type: 'relationship', relationTo: 'authors', label: t('Reviewed by', 'Проверил'), admin: { position: 'sidebar' } },
    { name: 'featured', type: 'checkbox', defaultValue: false, label: t('First on the home page', 'Первой на главной'), admin: { position: 'sidebar', description: t('The home page shows three articles: ticked ones first, then the newest. Goes live after “Publish changes”.', 'На главной три статьи: сначала с галочкой, остальные места — самые свежие. Вступает в силу после «Опубликовать изменения».') } },
    { name: 'readingTime', type: 'number', label: t('Reading time, min', 'Время чтения, мин'), admin: { position: 'sidebar', readOnly: true, description: t('Calculated from the text.', 'Считается по тексту.') } },
  ],
}

export const ContactRequests: CollectionConfig = {
  slug: 'contact-requests',
  labels: { singular: t('Request', 'Заявка'), plural: t('Contact requests', 'Заявки с сайта') },
  admin: { useAsTitle: 'email', group: groups.inbox, defaultColumns: ['firstName', 'lastName', 'company', 'status', 'createdAt'], listSearchableFields: ['email', 'company', 'firstName', 'lastName'] },
  defaultSort: '-createdAt',
  access: { read: editorial, create: () => true, update: editorial, delete: adminOnly },
  fields: [
    { type: 'row', fields: [{ name: 'firstName', type: 'text', required: true, label: t('First name', 'Имя'), admin: { readOnly: true } }, { name: 'lastName', type: 'text', required: true, label: t('Last name', 'Фамилия'), admin: { readOnly: true } }] },
    { type: 'row', fields: [{ name: 'email', type: 'email', required: true, admin: { readOnly: true } }, { name: 'company', type: 'text', required: true, label: t('Company', 'Компания'), admin: { readOnly: true } }, { name: 'title', type: 'text', label: t('Position', 'Должность'), admin: { readOnly: true } }] },
    { name: 'message', type: 'textarea', required: true, label: t('Message', 'Сообщение'), admin: { readOnly: true } },
    { type: 'row', fields: [{ name: 'newsletter', type: 'checkbox', defaultValue: false, label: t('Wants the newsletter', 'Хочет рассылку'), admin: { readOnly: true } }, { name: 'locale', type: 'select', label: t('Site language', 'Язык сайта'), options: ['en', 'ru'], admin: { readOnly: true } }] },
    { name: 'sourceIp', type: 'text', label: 'IP', admin: { readOnly: true }, access: { read: signedIn, update: () => false } },
    { name: 'status', type: 'select', required: true, defaultValue: 'new', label: t('Status', 'Статус'), options: [{ label: t('New', 'Новая'), value: 'new' }, { label: t('In progress', 'В работе'), value: 'in-progress' }, { label: t('Replied', 'Отвечено'), value: 'replied' }, { label: t('Archived', 'В архиве'), value: 'archived' }], admin: { position: 'sidebar' } },
    { name: 'internalNotes', type: 'textarea', label: t('Internal notes', 'Заметки команды'), admin: { position: 'sidebar' }, access: { create: signedIn, read: signedIn, update: signedIn } },
  ],
}

const normalizePath: FieldHook = ({ value }) => {
  if (typeof value !== 'string') return value
  const trimmed = value.trim()
  if (/^https?:\/\//i.test(trimmed)) {
    const url = new URL(trimmed)
    // Same-site absolute URLs are stored as paths so they keep working across domains.
    if (url.origin !== new URL(origin).origin) return trimmed
    return (url.pathname.replace(/\/+$/, '') || '/') + url.search
  }
  return ('/' + trimmed.replace(/^\/+/, '')).replace(/(.)\/+$/, '$1')
}

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  labels: { singular: t('Redirect', 'Редирект'), plural: t('Redirects', 'Редиректы') },
  admin: {
    useAsTitle: 'from', group: groups.admin, defaultColumns: ['from', 'to', 'permanent'],
    description: t('Without a language (/work/old) a rule works for every language and keeps the visitor’s one.', 'Путь без языка (/work/old) работает для всех языков и сохраняет язык посетителя.'),
  },
  access: { read: anyone, create: editorial, update: editorial, delete: adminOnly },
  hooks: revalidateHooks,
  fields: [
    { type: 'row', fields: [
      { name: 'from', type: 'text', required: true, unique: true, label: t('From', 'Откуда'), hooks: { beforeValidate: [normalizePath] }, admin: { ...half(), placeholder: '/work/old-case' } },
      { name: 'to', type: 'text', required: true, label: t('To', 'Куда'), hooks: { beforeValidate: [normalizePath] }, admin: { ...half(), placeholder: '/work/new-case' } },
    ] },
    { name: 'permanent', type: 'checkbox', defaultValue: true, label: t('Permanent (308) — search engines move the ranking', 'Навсегда (308) — поисковики перенесут позиции') },
  ],
}

export const LegalPages: CollectionConfig = {
  slug: 'legal-pages',
  labels: { singular: t('Legal page', 'Юридическая страница'), plural: t('Legal pages', 'Юридические страницы') },
  admin: { useAsTitle: 'title', group: groups.pages, defaultColumns: ['title', 'page', 'effectiveDate'] },
  access: { read: anyone, create: editorial, update: editorial, delete: adminOnly },
  hooks: revalidateHooks,
  fields: [
    { type: 'row', fields: [
      { name: 'page', type: 'select', required: true, unique: true, label: t('Page', 'Страница'), admin: half(), options: [{ label: t('Privacy policy — /privacy', 'Политика конфиденциальности — /privacy'), value: 'privacy' }, { label: t('Terms of use — /terms', 'Условия использования — /terms'), value: 'terms' }, { label: t('Cookie policy — /cookies', 'Политика cookie — /cookies'), value: 'cookies' }] },
      { name: 'effectiveDate', type: 'date', required: true, label: t('Effective from', 'Действует с'), admin: { ...half(), date: { pickerAppearance: 'dayOnly' } } },
    ] },
    { name: 'title', type: 'text', required: true, localized: true, label: t('Title', 'Заголовок') },
    {
      name: 'sections', type: 'array', localized: true, label: t('Sections', 'Разделы'), labels: { singular: t('Section', 'Раздел'), plural: t('Sections', 'Разделы') },
      admin: { initCollapsed: true, components: { RowLabel: '@/components/admin/RowLabel#HeadingRowLabel' } },
      fields: [{ name: 'heading', type: 'text', required: true, label: t('Heading', 'Заголовок') }, { name: 'body', type: 'textarea', required: true, label: t('Text', 'Текст'), admin: { rows: 6 } }],
    },
  ],
}

export { MediaFiles } from './mediaStore'
