// Locales the public site is published in. Payload stores more (see payload.config.ts), but only these are routed.
export const locales = ['en', 'ru'] as const
export type Locale = (typeof locales)[number]

export type CaseStudy = {
  slug: string
  client: string
  industry: string
  categorySlug?: string
  year: string
  title: string
  services: string[]
  metric?: string
  metricDetail: string
  image: string
  imageAlt: string
  heroImage?: string
  heroImageAlt?: string
  overview?: string
  clientName?: string
  role?: string
  timeline?: string
  stack?: string
  /** The live project — the “Visit website” button on the case page. */
  projectUrl?: string
  gallery?: Array<{ image: string; alt: string; caption: string; contained?: boolean }>
  challenge: string
  challengeLead?: string
  challengeParagraphs?: string[]
  approach: Array<{ number: string; title: string; body: string; deliverables?: string[] }>
  results: Array<{ value: string; label: string }>
  seo?: SeoData
}

export type SeoData = { title?: string; description?: string; image?: string; noIndex?: boolean }

/** Case categories (the /work filter). `code` is what a bundled case names in `industry`. */
export const workCategories = [
  { code: 'EDUCATION', slug: 'education', name: 'Education' },
  { code: 'INDUSTRY', slug: 'industry', name: 'Industry' },
  { code: 'WELLNESS', slug: 'wellness', name: 'Wellness & travel' },
  { code: 'CONSULTING', slug: 'consulting', name: 'Research & consulting' },
] as const

const workCategory = (industry: string) => workCategories.find((item) => item.code === industry.toUpperCase())
/** Maps a bundled case's industry onto its seeded category slug. */
export function industrySlug(industry: string) { return workCategory(industry)?.slug || industry.toLowerCase() }
/** English category name of a bundled case's industry. */
export function categoryName(industry: string) { return workCategory(industry)?.name || industry }

// Real projects. Case copy follows what each live site does; `results` stay empty until there are measured figures.
export const cases: CaseStudy[] = [
  {
    slug: 'navykus',
    client: 'Navykus',
    industry: 'EDUCATION',
    year: '2026',
    title: 'International student community platform',
    services: ['UX/UI design', 'React', 'Payload CMS', 'Localization'],
    metricDetail: 'Championships, team search and a catalogue of opportunities in one platform in eight languages — with profile moderation and an admin built around the team.',
    image: '/media/case-navykus.jpg',
    imageAlt: 'Navykus participants working on a project together',
    overview: 'Navykus is an international education platform for students aged 10 to 22: online championships built on real cases, team search, project activities and mentors. We designed and built the whole platform — from the interface to the CMS, moderation and automatic translation.',
    clientName: 'Navikus Global Education',
    role: 'Design & development',
    timeline: '2 months',
    stack: 'React · Vite · Payload CMS · Node.js',
    projectUrl: 'https://navykus.tech',
    challenge: 'Navykus needed a working platform rather than a brochure site.',
    challengeLead: 'One platform for an audience from many countries — students, parents, experts and partners, each reading in their own language.',
    challengeParagraphs: [
      'Navykus needed a working platform rather than a brochure site: championships with applications and a jury, a catalogue of internships, grants and events, and profiles of participants looking for a team. The content changes every week and has to go out in eight languages at once, including right-to-left Arabic.',
      'Safety was a task of its own. Most users are minors, so no profile or proposal may reach the site unchecked — and checking must not turn into manual back-and-forth with every participant.',
    ],
    approach: [
      { number: '01', title: 'Roles and structure', body: 'We mapped the roles — student, parent, school, expert, partner — and gave each its own path: from the first visit to a championship application or a profile in team search.', deliverables: ['Role and user journey map', 'Site structure and page set', 'Copy and FAQ for every audience'] },
      { number: '02', title: 'Interface and visual language', body: 'A glassy, living aesthetic with ambient light and motion that stays light on phones. The catalogues of opportunities and activities got search and filters; championships got their own pages with tracks, jury and judging criteria.', deliverables: ['Responsive UI for every section', 'Catalogues with search and filters', 'Championship pages with an application form'] },
      { number: '03', title: 'CMS, moderation and translation', body: 'We set up Payload CMS and shaped the admin around the team: a tree of page texts, a media library, a championship archive and a moderation queue that emails participants about the decision. New content is translated into eight languages by AI; editors only review it.', deliverables: ['Admin with a page-text tree and media library', 'Moderation of profiles and proposals with email notices', 'Automatic translation into 8 languages'] },
      { number: '04', title: 'Launch and support', body: 'Automated deployment to a dedicated server, an installable PWA that offers updates, SEO markup and a sitemap. After launch we keep refining the platform with the Navykus team.', deliverables: ['CI/CD and a production server', 'PWA and mobile performance', 'Post-launch support and development'] },
    ],
    results: [],
  },
  {
    slug: 'eco-wood-production',
    client: 'Eco Wood',
    industry: 'INDUSTRY',
    year: '2026',
    title: 'Industrial group website with an interactive site map',
    services: ['UX/UI design', 'React', 'Node.js', 'Interactive map'],
    metricDetail: 'Two plants and a hotel on a live aerial photo: every building is clickable, and a timber order can be put together parameter by parameter right on the site.',
    image: '/media/case-eco-wood.jpg',
    imageAlt: 'Aerial view of the Eco Wood Production site',
    overview: 'Eco Wood Production is an industrial group of two plants and a hotel: full-cycle woodworking and cable-drum manufacturing. We built a site where the production can literally be explored — the aerial photo of the site became the navigation, and the enquiry form became an order configurator.',
    clientName: 'Eco Wood Production',
    role: 'Design & development',
    timeline: '1 week',
    stack: 'React · Vite · Tailwind CSS · Node.js',
    projectUrl: 'https://factory-map-production.up.railway.app',
    challenge: 'The group has three different lines of business, each with its own audience.',
    challengeLead: 'A B2B buyer needs to see a real plant behind the website — and to pass on technical requirements quickly.',
    challengeParagraphs: [
      'The group has three different lines of business — woodworking, cable drums and a hotel — each with its own audience: procurement, engineers, business travellers. The site had to show the scale of the production without drowning visitors in a catalogue.',
      'Timber prices depend on species, section, moisture and volume, so a price calculator makes no sense. The plant needed an enquiry that already holds every parameter, so the production team can answer without follow-up calls.',
    ],
    approach: [
      { number: '01', title: 'The site map', body: 'We turned the aerial photo of the plant into navigation: buildings light up on hover and lead to their sections — woodworking, cable drums and the hotel. The hotel has an interactive plan of its own.', deliverables: ['Interactive aerial photo with clickable buildings', 'Separate interactive hotel plan', 'Map adapted for phones'] },
      { number: '02', title: 'Production as a story', body: 'The route from the log yard to a finished batch is laid out in six stages, with quality control at each one. Key figures — line capacity, inspection stages, dispatch times — became animated counters.', deliverables: ['Interactive six-stage production route', 'Animated production figures', 'Product pages for each line'] },
      { number: '03', title: 'Enquiry configurator', body: 'Instead of a name-and-phone form, a parameter builder: product type, species, dimensions, volume, moisture, finishing, delivery and an attached specification. The summary updates as you go and reaches the production team by email.', deliverables: ['Parameter configurator with a live summary', 'Specification upload in PDF, DOC and XLS', 'Enquiry emails to the plant'] },
      { number: '04', title: 'Launch', body: 'A light React and Vite front end and a Node.js server that protects the forms from spam and overload. The site runs on Railway and is ready to move to the group’s domain.', deliverables: ['Node.js server with form protection', 'Deployment and environments', 'Image and loading optimisation'] },
    ],
    results: [],
  },
  {
    slug: 'quinta-essentia',
    client: 'Quinta Essentia',
    industry: 'WELLNESS',
    year: '2026',
    title: 'Website for a countryside wellness resort',
    services: ['UX/UI design', 'Next.js', 'Motion design'],
    metricDetail: 'A resort that is still in development, told through its idea: two shores, a working hydroelectric plant and a museum of electricity — and a site that already collects enquiries.',
    image: '/media/case-quinta-essentia.jpg',
    imageAlt: 'Quinta Essentia countryside resort by the water',
    overview: 'Quinta Essentia is a countryside resort by the water in Belarus, where medicine and spa sit next to retreats and silence. The project is still in development, so the site had to sell the idea before the doors open: convey the feel of the place, explain the concept and gather the first guests, partners and investors.',
    role: 'Design & development',
    stack: 'Next.js · React',
    projectUrl: 'https://quintaessentia.by',
    challenge: 'The resort has an unusual concept that a standard hotel template cannot carry.',
    challengeLead: 'Show a place that is still being built so that people want to go there.',
    challengeParagraphs: [
      'The resort has an unusual concept. The left shore is about active longevity — check-ups, spa, nutrition; the right one is about retreats, meditation and solitude; a bridge joins them. Add a working hydroelectric plant and a museum of electricity, and it is clear that a standard hotel template will not do.',
      'The site also speaks to several audiences at once — future guests, partners, investors and event organisers — and each of them needs their own reason to get in touch.',
    ],
    approach: [
      { number: '01', title: 'Concept and structure', body: 'We turned the idea of the resort into a clear route: two shores, the bridge between them, the engineering heart of the project and the ways to stay. Each service — medical centre, spa, restaurant, accommodation — has its own page.', deliverables: ['Site structure and service pages', 'Copy for the “Two shores, one path” concept', 'Scenarios for guests, partners and investors'] },
      { number: '02', title: 'Atmosphere', body: 'A calm visual language in natural colours, with video and a panorama of the grounds. The motion is soft and slow — in the rhythm of the place rather than of a landing page.', deliverables: ['Visual language and typography', 'Video and a panorama of the grounds', 'Motion and responsive layout'] },
      { number: '03', title: 'Enquiries', body: 'The form asks what the visitor is interested in — a stay, a partnership, investment or an event — and accepts any contact that suits them: phone, Telegram or WhatsApp. The team knows who they are talking to from the first message.', deliverables: ['Enquiry form segmented by interest', 'Spam protection', 'Contact via messengers'] },
      { number: '04', title: 'Development and launch', body: 'The site runs on Next.js with server rendering, so pages open fast and are indexed well. The journal lets the team publish news from the build and warm up the audience before the opening.', deliverables: ['Next.js with server rendering', 'SEO and social sharing markup', 'Journal for project news'] },
    ],
    results: [],
  },
  {
    slug: 'crpc-integra',
    client: 'CRPC INTEGRA',
    industry: 'CONSULTING',
    year: '2026',
    title: 'Digital platform for a global research centre',
    services: ['UX/UI design', 'Next.js', 'CMS'],
    metricDetail: 'A complex methodology in a readable structure: seven concepts, the NEXUS platform, partnership protocols and projects — in two languages, with a CMS of its own.',
    image: '/media/case-crpc-integra.jpg',
    imageAlt: 'CRPC Evolution visual: a brain made of light',
    overview: 'CRPC INTEGRA is a global research centre that develops a methodology of cognitive reconstruction and runs projects ranging from agricultural clusters in Belarus to a technology hub in Saudi Arabia. We built the site that presents this ecosystem to governments, corporations, funds and research institutions.',
    role: 'Design & development',
    stack: 'Next.js · React',
    projectUrl: 'https://crpc-integra.com',
    challenge: 'The methodology spans seven original concepts, a digital platform and dozens of studies.',
    challengeLead: 'Make large, unconventional ideas readable for government and corporate partners.',
    challengeParagraphs: [
      'The CRPC INTEGRA methodology spans seven original concepts — from the individual type of thinking to a sovereign human-capital exchange — plus the NEXUS digital platform and dozens of studies. That much material easily becomes a wall of text, and the audience — officials, investors, scientists — will not wade through it.',
      'The centre also publishes news, research and projects all the time, so the site had to be a publication the team runs itself in Russian and English rather than a static showcase.',
    ],
    approach: [
      { number: '01', title: 'Architecture of ideas', body: 'We split the content into levels: a methodology of seven concepts, the NEXUS platform, partnership, projects, science and publications. On the home page each concept is a short thesis; the full version lives on its own page.', deliverables: ['Information architecture', 'Structure for concepts and projects', 'Section navigation'] },
      { number: '02', title: 'Visual language', body: 'A strict, institutional look that carries long texts: large type, numbering and project statuses — “in design”, “in development”.', deliverables: ['Home and inner page design', 'Project cards with statuses', 'Typography for long reads'] },
      { number: '03', title: 'Content platform', body: 'A CMS where the team publishes news, research and projects with covers on its own. The site works in two languages — Russian and English.', deliverables: ['CMS for news, research and projects', 'Bilingual RU/EN content', 'Cover upload and optimisation'] },
      { number: '04', title: 'Partnership and launch', body: 'A dedicated section sets out the partnership protocols: partner categories, forms of cooperation and financial models. The site runs on Next.js with server rendering on the client’s own server.', deliverables: ['Partnership protocols section', 'Next.js with server rendering', 'SEO for both languages'] },
    ],
    results: [],
  },
]

/** A /work card: the client name with the case's short description (`metricDetail` — the home card text). */
export type WorkIndexItem = { slug: string; title: string; industry: string; categorySlug: string; services: string; description: string; image: string; imageAlt: string }
export const workProjects: WorkIndexItem[] = cases.map((item) => ({ slug: item.slug, title: item.client, industry: categoryName(item.industry), categorySlug: industrySlug(item.industry), services: item.services.join(' · ').toUpperCase(), description: item.metricDetail, image: item.image, imageAlt: item.imageAlt }))

export type Article = {
  slug: string
  /** Display label of the category (already localized when it comes from the CMS). */
  category: string
  categorySlug?: string
  title: string
  excerpt: string
  date: string
  displayDate: string
  readingTime: string
  image: string
  imageAlt: string
  author: string
  reviewer?: string
  body: Array<{ heading?: string; paragraphs: string[] }>
  richText?: unknown
  sources?: Array<{ label: string; url: string }>
  seo?: SeoData
}

export const articles: Article[] = [
  {
    slug: 'why-react-nextjs-nestjs-2026', category: 'Tech',
    title: 'Why React, Next.js and NestJS are our default stack in 2026',
    excerpt: 'How we made our architecture decisions and why we chose exactly these technologies for building products',
    date: '2026-01-24', displayDate: '24 Jan 2026', readingTime: '8 min',
    image: '/media/article-ai.png', imageAlt: 'Abstract connected technology system', author: 'DIOXOID Engineering',
    body: [
      { paragraphs: ['A default stack is not a claim that one tool is best for every product. It is a way to make routine decisions once, preserve engineering attention for the hard parts, and build operational knowledge that compounds from one release to the next.', 'React gives our teams a broad, stable component model. Next.js supplies the production framework around it: routing, server rendering, metadata, image delivery and a clear path from static content to dynamic product surfaces. NestJS becomes useful when a domain needs an independent service boundary, long-running processes or multiple clients beyond the web application.'] },
      { heading: 'The boundary matters more than the logo', paragraphs: ['For content-heavy products, Next.js Server Components can read directly from a CMS or database without creating an internal REST layer. For complex transactional domains, a dedicated NestJS service can own workflows and invariants. We do not add that service merely to make a diagram look more “enterprise.”', 'The deciding questions are operational: Who owns the data? Which clients need it? Does the workflow require queues, independent scaling or a release cadence separate from the web application? If those answers are unclear, keeping the boundary inside one application is usually the more responsible choice.'] },
      { heading: 'Where we choose differently', paragraphs: ['A highly interactive internal tool may be better served by a lean React application. A content site can be simpler with Next.js and a headless CMS alone. A compute-heavy service may belong in Python or Go. Technology selection should reduce product risk, not advertise technical taste.', 'Our stack is therefore a starting hypothesis. Discovery validates it against security, team capability, integration constraints, expected traffic and the cost of operating the system after launch.'] },
    ],
  },
  {
    slug: 'mvp-strategy-six-weeks', category: 'Development',
    title: 'MVP strategy: shipping a digital product in six weeks',
    excerpt: 'A step-by-step process from idea to launch, focused on the key metrics',
    date: '2026-02-12', displayDate: '12 Feb 2026', readingTime: '6 min',
    image: '/media/article-mvp.png', imageAlt: 'Product planning session with sketches and notes', author: 'DIOXOID Product',
    body: [
      { paragraphs: ['Six weeks is enough to release something valuable when the team is solving one well-defined problem. It is not enough to compress a year-long roadmap into a smaller calendar. The difference is scope discipline.', 'Before design starts, write down the user, the moment of need and the observable change the product must create. If a feature does not help test that chain, it is a candidate for the next release.'] },
      { heading: 'Keep the complete journey', paragraphs: ['An MVP should be narrow, but it should not be broken. A customer must be able to arrive, understand the offer, complete the core task and know what happens next. Cutting an entire supporting workflow is often safer than leaving every workflow half-finished.', 'We protect trust, accessibility, analytics and basic operational tooling. Those are not polish. Without them, teams cannot safely serve users or learn from the release.'] },
      { heading: 'Use evidence to earn scope', paragraphs: ['Agree on success signals before implementation. Combine product analytics with support conversations and direct observation. Review them every week, and only expand scope when the current behavior is understood.', 'A strong six-week release is not the end of development. It is a credible first version with enough structural quality to support the next decision.'] },
    ],
  },
  {
    slug: 'clean-code-as-investment', category: 'Development',
    title: 'Clean code as an investment: why we do not build disposables',
    excerpt: 'How code review and refactoring speed up development in the long run',
    date: '2026-03-03', displayDate: '03 Mar 2026', readingTime: '7 min',
    image: '/media/article-clean-code.png', imageAlt: 'Code displayed on a dark engineering workstation', author: 'DIOXOID Engineering',
    body: [
      { paragraphs: ['“We will rewrite it later” is rarely a technical plan. By the time a product proves valuable, the team is serving customers, protecting revenue and shipping commitments. A rewrite must then compete with the exact opportunities the first release created.', 'This does not mean early products need elaborate architecture. It means the code should communicate its domain, automate critical checks and leave replaceable boundaries around decisions that are likely to change.'] },
      { heading: 'Measure the cost of change', paragraphs: ['Code quality becomes visible in lead time, defect escape rate and the amount of coordination required for a small change. A system is becoming expensive when engineers must rediscover the same rules, touch unrelated areas or rely on manual release rituals.', 'Useful engineering practices are proportional: typed contracts at integration boundaries, tests around business invariants, observable production behavior and short documentation for decisions that are not obvious from the code.'] },
      { heading: 'Build for the second year', paragraphs: ['The goal is not abstract perfection. It is preserving the ability to respond when the product learns something new. We accept tactical compromises when their impact is explicit, contained and recorded—not when they silently become the architecture.', 'Maintainability is a product capability. It determines how quickly a team can turn new evidence into a safer, better experience.'] },
    ],
  },
  {
    slug: 'ux-research-shapes-the-product', category: 'Design',
    title: 'How to run UX research that actually shapes the product',
    excerpt: 'Methods and tools for qualitative and quantitative research',
    date: '2026-03-18', displayDate: '18 Mar 2026', readingTime: '9 min',
    image: '/media/journal-ux.png', imageAlt: 'Product research analytics shown on a dark monitor', author: 'DIOXOID Design',
    body: [
      { paragraphs: ['Research creates value when it changes a decision. A polished report that confirms what a team already planned may be informative, but it has not reduced product risk.', 'Start by naming the decision, the uncertainty behind it and the evidence that would cause the team to choose differently. This keeps interviews, analytics and usability sessions focused on consequences rather than collecting opinions.'] },
      { heading: 'Combine behavior with explanation', paragraphs: ['Product analytics reveal where behavior changes; interviews and observation help explain why. Neither source is complete alone. Triangulating them prevents a loud anecdote or a clean chart from becoming false certainty.', 'Recruit participants who have recently experienced the relevant situation. Ask them to reconstruct concrete events and show existing workarounds instead of predicting what they might do with a hypothetical feature.'] },
      { heading: 'Make the output operational', paragraphs: ['Bring product, design and engineering into synthesis. Record the evidence, confidence and implication for each finding, then connect it to a specific backlog, prototype or measurement change.', 'The strongest research repository is not the largest one. It is the one a team can revisit when the next decision exposes the same assumption.'] },
    ],
  },
]

export type JournalIndexItem = { articleSlug: string; category: string; categorySlug?: string; title: string; excerpt: string; image: string; imageAlt: string }
export const journalIndex: JournalIndexItem[] = [
  { articleSlug: 'why-react-nextjs-nestjs-2026', category: 'Tech', title: 'Why this stack', excerpt: 'What each part of the stack handles, where its limits are and at what point we switch tools.', image: '/media/journal-stack.png', imageAlt: 'React, Next.js and NestJS architecture diagram' },
  { articleSlug: 'mvp-strategy-six-weeks', category: 'Development', title: 'A product in six weeks', excerpt: 'What goes into the first version, what waits for the second, and why that choice decides the fate of the release.', image: '/media/journal-mvp.png', imageAlt: 'Product team collaborating around a table' },
  { articleSlug: 'clean-code-as-investment', category: 'Development', title: 'The price of quick fixes', excerpt: 'What rushed code really costs: we count it in engineering hours and in money in the second year.', image: '/media/journal-clean.png', imageAlt: 'Engineering workstation displaying source code' },
  { articleSlug: 'ux-research-shapes-the-product', category: 'Design', title: 'Research that changes the product', excerpt: 'How interviews, analytics and tests turn into product decisions instead of reports nobody opens.', image: '/media/journal-ux.png', imageAlt: 'Research analytics dashboard on a monitor' },
]

export const processSteps = [
  { number: '01', title: 'Research & analysis', body: 'We immerse ourselves in your market, audience, and competitive landscape. Every design decision starts with evidence — not assumptions.', deliverables: ['Competitive audit and benchmarking report', 'User persona and journey mapping', 'Stakeholder interview synthesis', 'Strategic brief and project roadmap'] },
  { number: '02', title: 'Prototyping', body: 'We turn the highest-risk assumptions into working product flows, testing the core journey before expensive implementation begins.', deliverables: ['Information architecture and user flows', 'Interactive product prototype', 'Usability testing and iteration', 'Validated feature priorities'] },
  { number: '03', title: 'UI/UX design', body: 'We create an accessible visual system that gives every screen, state and interaction one coherent product language.', deliverables: ['Responsive interface design', 'Component and pattern library', 'Interaction and motion specification', 'Developer-ready design handoff'] },
  { number: '04', title: 'Development', body: 'Design and engineering work as one product team, delivering secure, reviewable increments instead of a final big-bang release.', deliverables: ['Production frontend and services', 'CMS and third-party integrations', 'Automated deployment pipeline', 'Technical documentation'] },
  { number: '05', title: 'Testing & QA', body: 'We validate the experience across behavior, accessibility, performance, security and the edge cases real users will encounter.', deliverables: ['Automated regression coverage', 'Cross-browser and device testing', 'Accessibility review', 'Release readiness report'] },
  { number: '06', title: 'Launch & support', body: 'We release with observability in place, support the team through adoption, and improve the product using production evidence.', deliverables: ['Production launch plan', 'Monitoring and analytics', 'Post-launch stabilization', 'Continuous improvement roadmap'] },
]

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale)
}

