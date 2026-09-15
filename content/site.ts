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
    title: 'Education platform for an international student community',
    services: ['UX/UI design', 'React', 'Payload CMS', 'Localization'],
    metricDetail: 'A platform for online championships, team search and a catalogue of opportunities in eight languages — with content moderation and a custom content management system.',
    image: '/media/case-navykus.jpg',
    imageAlt: 'Navykus participants working on a project together',
    overview: 'Navykus is an international education platform for students aged 10 to 22: online championships built on real business cases, project activities, mentoring and team search. DIOXOID delivered the project end to end — from product logic and design to development, the CMS and automated localisation.',
    clientName: 'Navikus Global Education',
    role: 'Design & development',
    timeline: '2 months',
    stack: 'React · Vite · Payload CMS · Node.js',
    projectUrl: 'https://navykus.tech',
    challenge: 'Navykus needed a full platform rather than an information website.',
    challengeLead: 'Build a single platform for a multilingual audience where content ships fast and participant safety is guaranteed.',
    challengeParagraphs: [
      'Navykus needed a full platform rather than an information website: championships with applications and an expert jury, a catalogue of internships, grants and events, and participant profiles for team search. Content is updated weekly and has to go live in eight languages at once, including right-to-left Arabic.',
      'Safety was a separate requirement: most of the audience are minors. Every profile and every proposal has to be reviewed before publication — without adding workload to the team.',
    ],
    approach: [
      { number: '01', title: 'Discovery & strategy', body: 'We defined the key roles on the platform — student, parent, school, expert and partner — and mapped a journey for each: from the first visit to a championship application or a published profile. This shaped the section structure and development priorities.', deliverables: ['Role and user journey map', 'Platform information architecture', 'Content strategy for each audience'] },
      { number: '02', title: 'UX architecture', body: 'We designed catalogues of opportunities and activities with search and filters, championship pages with tracks, jury and judging criteria, and the application and profile forms. The interface is built for eight languages, Arabic included.', deliverables: ['Catalogues with search and filters', 'Championship pages and application forms', 'Interface in 8 languages'] },
      { number: '03', title: 'Visual design', body: 'We created a visual language of glass surfaces, ambient light and motion that conveys the modern character of the project while staying fast on mobile devices.', deliverables: ['Visual concept and UI kit', 'Motion system', 'Responsive layouts for every section'] },
      { number: '04', title: 'Development & launch', body: 'We built the front end on React and Vite and a Payload CMS tailored to the team: a tree of page texts, a media library, a championship archive and a moderation queue with email notifications to participants. New content is translated into eight languages by AI. The platform works as a PWA and ships through automated deployment.', deliverables: ['Payload CMS with moderation and notifications', 'Automated AI translation into 8 languages', 'PWA and CI/CD'] },
    ],
    results: [],
  },
  {
    slug: 'eco-wood-production',
    client: 'Eco Wood',
    industry: 'INDUSTRY',
    year: '2026',
    title: 'Corporate website with an interactive production site map',
    services: ['UX/UI design', 'React', 'Node.js', 'Interactive map'],
    metricDetail: 'A corporate website with an interactive map of the production site and an enquiry configurator that captures the technical parameters of an order.',
    image: '/media/case-eco-wood.jpg',
    imageAlt: 'Aerial view of the Eco Wood Production site',
    overview: 'Eco Wood Production is an industrial group of two plants and a hotel: full-cycle woodworking and cable-drum manufacturing. DIOXOID developed a corporate website that shows the scale of production and turns a client enquiry into a technical request.',
    clientName: 'Eco Wood Production',
    role: 'Design & development',
    timeline: '1 week',
    stack: 'React · Vite · Tailwind CSS · Node.js',
    projectUrl: 'https://factory-map-production.up.railway.app',
    challenge: 'The group works in three lines of business, each with its own audience.',
    challengeLead: 'Show B2B clients the real scale of production and shorten the path from the first visit to a technically precise enquiry.',
    challengeParagraphs: [
      'The group works in three lines of business — woodworking, cable drums and hospitality — each with its own audience: procurement teams, engineers and visiting specialists. The website had to present every line in one structure without overloading visitors.',
      'The price of sawn timber depends on species, section, moisture and volume, so a standard calculator does not apply. The plant needed an enquiry format that holds every order parameter from the start, so the production team can prepare a response without further clarification.',
    ],
    approach: [
      { number: '01', title: 'Discovery & strategy', body: 'We analysed the audience of each line of business and their tasks on the site, identified what builds trust for a B2B client — production capacity, quality control and dispatch times — and built the site structure around it.', deliverables: ['Audience and scenario analysis', 'Site structure by line of business', 'Content structure'] },
      { number: '02', title: 'UX architecture', body: 'An aerial photo of the production site became the main navigation: buildings are interactive and lead to the sections of their lines of business, and the hotel has a plan of its own. The production process is presented as a six-stage route — from the log yard to the finished batch.', deliverables: ['Interactive site map', 'Interactive hotel plan', 'Six-stage production route'] },
      { number: '03', title: 'Visual design', body: 'The visual language rests on photography of the site, a restrained palette and contrasting typography. Key figures — line capacity, quality-control stages and dispatch times — are shown as animated counters.', deliverables: ['Design concept', 'Animated production figures', 'Responsive layouts'] },
      { number: '04', title: 'Development & launch', body: 'We built the site on React and Vite with a Node.js back end. The enquiry configurator captures product type, species, dimensions, volume, moisture, finishing and delivery, accepts a specification as an attachment and sends the summary to the production team. The forms are protected against spam and overload.', deliverables: ['Enquiry configurator with a live summary', 'Specification upload (PDF, DOC, XLS)', 'Email notifications and form protection'] },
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
    metricDetail: 'A brand website for a wellness resort in development: the concept, the atmosphere of the place and enquiries from guests, partners and investors.',
    image: '/media/case-quinta-essentia.jpg',
    imageAlt: 'Quinta Essentia countryside resort by the water',
    overview: 'Quinta Essentia is a countryside wellness resort by the water in Belarus that brings together active-longevity programmes, a spa and a medical centre with retreats and mindfulness practices. DIOXOID created a website that presents the project ahead of its opening: it explains the concept, conveys the atmosphere of the place and builds an audience of interested guests, partners and investors.',
    role: 'Design & development',
    stack: 'Next.js · React',
    projectUrl: 'https://quintaessentia.by',
    challenge: 'The Quinta Essentia concept is built on the idea of two shores.',
    challengeLead: 'Present a resort still in development so that it inspires trust and the wish to visit today.',
    challengeParagraphs: [
      'The Quinta Essentia concept is built on the idea of two shores: the Longevity Shore is devoted to diagnostics, recovery and care for the body, the Clarity Shore to silence, meditation and inner restoration. A bridge connects them, and the resort runs on its own working hydroelectric plant, which will house a museum of electricity. A concept this layered cannot be conveyed through a standard hotel template.',
      'The website speaks to several audiences at once — future guests, partners, investors and event organisers — and each of them needs a clear path to get in touch.',
    ],
    approach: [
      { number: '01', title: 'Discovery & strategy', body: 'We shaped the narrative structure of the site: the two shores, the bridge as the architectural focal point, the hydroelectric plant and museum, and the ways to stay. The medical centre, spa, restaurant and accommodation each have their own page.', deliverables: ['Narrative concept', 'Site structure and service pages', 'Scenarios for guests, partners and investors'] },
      { number: '02', title: 'UX architecture', body: 'The site unfolds as a gradual immersion: from the overall idea to specific programmes and ways to stay. The enquiry form takes the purpose of the request into account — a stay, a partnership, investment or an event — and accepts the contact method that suits the visitor: phone, Telegram or WhatsApp.', deliverables: ['User journey from concept to enquiry', 'Segmented enquiry form', 'Navigation across the resort’s services'] },
      { number: '03', title: 'Visual design', body: 'A calm visual language in a natural palette, with video and a panorama of the grounds, conveys the atmosphere of the place. The motion is soft and unhurried, in the rhythm of a countryside retreat.', deliverables: ['Visual concept and typography', 'Video and a panorama of the grounds', 'Motion system'] },
      { number: '04', title: 'Development & launch', body: 'The website is built on Next.js with server rendering for fast loading and reliable indexing. A journal lets the team publish project news and keep the audience engaged until the opening.', deliverables: ['Next.js with server rendering', 'SEO and social sharing markup', 'Project news journal'] },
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
    metricDetail: 'A research centre website that structures a complex methodology, projects and studies for government and corporate partners — in two languages, with a content management system.',
    image: '/media/case-crpc-integra.jpg',
    imageAlt: 'CRPC Evolution visual: a brain made of light',
    overview: 'CRPC INTEGRA is a global research centre that develops a methodology of cognitive reconstruction and runs projects ranging from agricultural clusters in Belarus to a technology hub in Saudi Arabia. DIOXOID developed a digital platform that presents the centre’s ecosystem to governments, corporations, financial institutions and research organisations.',
    role: 'Design & development',
    stack: 'Next.js · React',
    projectUrl: 'https://crpc-integra.com',
    challenge: 'The CRPC INTEGRA methodology comprises seven original concepts, the NEXUS digital platform and dozens of studies.',
    challengeLead: 'Make a large-scale, unconventional methodology clear to government and corporate partners.',
    challengeParagraphs: [
      'The CRPC INTEGRA methodology comprises seven original concepts — from the individual type of thinking to a sovereign human-capital exchange — the NEXUS digital platform and dozens of studies. Without a considered structure, that much material turns into a solid wall of text, while the target audience — public officials, investors and scientists — expects clarity and quick access to the essentials.',
      'The centre publishes news, research and projects regularly, so the platform had to be a publication the team runs itself in Russian and English rather than a static presentation.',
    ],
    approach: [
      { number: '01', title: 'Discovery & strategy', body: 'We structured the content in levels: methodology, the NEXUS platform, partnership, projects, science and publications. For each concept we defined a short thesis for the home page and a full version for its own page.', deliverables: ['Information architecture', 'Hierarchy of concepts and projects', 'Section map'] },
      { number: '02', title: 'UX architecture', body: 'We designed navigation that leads visitors from the big idea to the details: numbered concepts, project cards with “in design” and “in development” statuses, and a dedicated section on partnership protocols — partner categories, forms of cooperation and financial models.', deliverables: ['Navigation scenarios', 'Project cards with statuses', 'Partnership protocols section'] },
      { number: '03', title: 'Visual design', body: 'A strict, institutional aesthetic built for long-form content: large typography, a clear grid and numbering make complex material easier to take in.', deliverables: ['Home and inner page design', 'Typography for long reads', 'Responsive layouts'] },
      { number: '04', title: 'Development & launch', body: 'The platform is built on Next.js with server rendering. A content management system lets the team publish news, research and projects with covers in two languages.', deliverables: ['Next.js with server rendering', 'CMS for news, research and projects', 'Bilingual RU/EN content'] },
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

