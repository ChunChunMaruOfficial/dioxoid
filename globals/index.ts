import type { Field, GlobalConfig } from 'payload'

import { anyone, editorial, groups, revalidateGlobal, t } from '../collections/shared'

const hooks = { afterChange: [revalidateGlobal] }
const access = { read: anyone, update: editorial }

const linkRow = (hrefName: 'href' | 'url', hrefLabel: ReturnType<typeof t> | string, placeholder: string, defaultValue?: string): Field => ({
  type: 'row', fields: [
    { name: 'label', type: 'text', required: true, label: t('Text', 'Текст'), admin: { width: '40%' } },
    { name: hrefName, type: 'text', required: true, defaultValue, label: hrefLabel, admin: { width: '60%', placeholder } },
  ],
})

export const HomePage: GlobalConfig = {
  slug: 'home-page', label: t('Home page', 'Главная'), admin: { group: groups.pages }, access, hooks,
  fields: [
    {
      type: 'tabs', tabs: [
        {
          label: t('Hero', 'Первый экран'), fields: [
            { name: 'hero', type: 'group', label: t('Headline', 'Заголовок'), admin: { description: t('Shown as “Line 1 italic-word” / “Line 2”, e.g. “Products, not / websites”.', 'Выводится как «Строка 1 слово-курсивом» / «Строка 2», например «Продукты, а не / сайты».') }, fields: [
              { type: 'row', fields: [
                { name: 'lineA', type: 'text', localized: true, required: true, label: t('Line 1', 'Строка 1'), admin: { width: '40%' } },
                { name: 'accent', type: 'text', localized: true, label: t('Italic word', 'Слово курсивом'), admin: { width: '20%' } },
                { name: 'lineB', type: 'text', localized: true, label: t('Line 2', 'Строка 2'), admin: { width: '40%' } },
              ] },
            ] },
            {
              name: 'stats', type: 'array', localized: true, maxRows: 4, label: t('Figures', 'Цифры'), labels: { singular: t('Figure', 'Цифра'), plural: t('Figures', 'Цифры') },
              admin: { description: t('Under the headline, up to four.', 'Под заголовком, до четырёх.') },
              fields: [{ type: 'row', fields: [{ name: 'value', type: 'text', required: true, label: t('Figure', 'Цифра'), admin: { width: '30%', placeholder: '40+' } }, { name: 'label', type: 'text', required: true, label: t('Caption', 'Подпись'), admin: { width: '70%' } }] }],
            },
          ],
        },
        {
          label: t('Featured work', 'Избранные кейсы'), description: t('Cases are picked with “On the home page” in Case studies.', 'Кейсы выбираются галочкой «На главной» в разделе «Кейсы».'), fields: [
            { name: 'featuredText', type: 'textarea', localized: true, label: t('Text next to the heading', 'Текст рядом с заголовком') },
          ],
        },
        {
          label: t('How we work', 'Как мы работаем'), fields: [
            {
              name: 'processSteps', type: 'array', localized: true, label: t('Steps', 'Этапы'), labels: { singular: t('Step', 'Этап'), plural: t('Steps', 'Этапы') },
              admin: { description: t('Numbers are added automatically.', 'Номера проставляются автоматически.'), initCollapsed: true, components: { RowLabel: '@/components/admin/RowLabel#TitleRowLabel' } },
              fields: [
                { name: 'title', type: 'text', required: true, label: t('Title', 'Название') },
                { name: 'body', type: 'textarea', required: true, label: t('Text', 'Текст') },
                { name: 'deliverables', type: 'array', label: t('What you get', 'Что получает клиент'), labels: { singular: t('Item', 'Пункт'), plural: t('Items', 'Пункты') }, fields: [{ name: 'text', type: 'text', required: true, label: false }] },
              ],
            },
          ],
        },
        {
          label: 'SEO', description: t('Also the default for pages without their own description.', 'Заодно это описание по умолчанию для страниц без своего.'), fields: [
            { name: 'seo', type: 'group', label: false, fields: [
              { name: 'title', type: 'text', localized: true, maxLength: 65, label: t('Title', 'Заголовок') },
              { name: 'description', type: 'textarea', localized: true, maxLength: 165, label: t('Description', 'Описание') },
            ] },
          ],
        },
      ],
    },
  ],
}

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings', label: t('Site settings', 'Настройки сайта'), admin: { group: groups.site }, access, hooks,
  fields: [
    {
      type: 'tabs', tabs: [
        {
          label: t('General', 'Общее'), fields: [
            { name: 'siteName', type: 'text', defaultValue: 'DIOXOID', required: true, label: t('Site name', 'Название сайта'), admin: { description: t('Logo text, browser-tab suffix and copyright.', 'Текст логотипа, хвост заголовка вкладки и копирайт.') } },
            { name: 'availability', type: 'checkbox', defaultValue: false, label: t('Show “Available for projects” in the footer', 'Показывать «Открыты для проектов» в футере') },
          ],
        },
        {
          label: t('Header', 'Шапка'), fields: [
            {
              name: 'navigation', type: 'array', localized: true, label: t('Menu', 'Меню'), labels: { singular: t('Link', 'Ссылка'), plural: t('Links', 'Ссылки') },
              admin: { description: t('Site paths without the language (/work) or full URLs.', 'Пути сайта без языка (/work) или полные ссылки.'), components: { RowLabel: '@/components/admin/RowLabel#LinkRowLabel' } },
              fields: [linkRow('href', t('Link', 'Ссылка'), '/work')],
            },
          ],
        },
        {
          label: t('Footer & contacts', 'Футер и контакты'), description: t('Also shown in the mobile menu and on the contact page.', 'Показываются также в мобильном меню и на странице контактов.'), fields: [
            { name: 'description', type: 'textarea', localized: true, label: t('Text under the logo', 'Текст под логотипом') },
            { type: 'row', fields: [{ name: 'email', type: 'email', label: 'Email', admin: { width: '50%' } }, { name: 'phone', type: 'text', label: t('Phone', 'Телефон'), admin: { width: '50%' } }] },
            { name: 'address', type: 'textarea', localized: true, label: t('Address', 'Адрес'), admin: { rows: 2 } },
            {
              name: 'servicesLinks', type: 'array', localized: true, label: t('Services column', 'Колонка «Услуги»'), labels: { singular: t('Link', 'Ссылка'), plural: t('Links', 'Ссылки') },
              admin: { initCollapsed: true, components: { RowLabel: '@/components/admin/RowLabel#LinkRowLabel' } },
              fields: [linkRow('href', t('Link', 'Ссылка'), '/contact', '/contact')],
            },
            {
              name: 'socialLinks', type: 'array', label: t('Social networks', 'Соцсети'), labels: { singular: t('Network', 'Соцсеть'), plural: t('Networks', 'Соцсети') },
              admin: { initCollapsed: true, components: { RowLabel: '@/components/admin/RowLabel#LinkRowLabel' } },
              fields: [linkRow('url', 'URL', 'https://linkedin.com/company/…')],
            },
          ],
        },
        {
          label: t('Enquiries', 'Заявки'), description: t('Requests from the contact form are in Inbox → Contact requests.', 'Сами заявки с формы — в разделе «Заявки с сайта».'), fields: [
            {
              name: 'replyEmail', type: 'group', label: t('Email to the sender', 'Письмо отправителю'),
              admin: { description: t('Sent to the address from the form right after it is submitted. Needs SMTP settings on the server.', 'Уходит на почту из формы сразу после отправки заявки. Работает, если на сервере настроена почта (SMTP).') },
              fields: [
                { name: 'enabled', type: 'checkbox', defaultValue: true, label: t('Send the email', 'Отправлять письмо') },
                { name: 'subject', type: 'text', localized: true, label: t('Subject', 'Тема') },
                { name: 'body', type: 'textarea', localized: true, label: t('Text', 'Текст'), admin: { rows: 10, description: t('{name} is replaced with the sender’s first name. Separate paragraphs with an empty line. A copy of their message and the contacts are added below.', '{name} заменяется на имя отправителя. Абзацы разделяйте пустой строкой. Ниже автоматически добавятся копия сообщения и контакты.') } },
              ],
            },
          ],
        },
      ],
    },
    // Bundled-content version already loaded into this database (scripts/prepare-db.ts).
    { name: 'contentVersion', type: 'number', defaultValue: 0, admin: { hidden: true } },
  ],
}
