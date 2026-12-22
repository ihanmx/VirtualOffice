import { expect, it } from 'vitest'
import { siteTextSchemas } from './siteText.schema'

const block = { title: 'T', text: 'B' }
const hero = { badge: 'Badge', ...block }
const button = { label: 'Go', to: '/contact' }

it('home: texts, renamed list fields and links', () => {
  const text = siteTextSchemas.home.parse({
    hero: { ...block, primary: button, secondary: { label: 'Demo', to: '/help' } },
    customers: { names: ['Orbit'] },
    steps: { ...block, items: [block] },
    lateness: {
      ...block,
      checks: ['One'],
      example: {
        start_label: 'Start',
        start: '6 PM',
        grace_label: 'Grace',
        grace: '10',
        join_label: 'Join',
        join: '6:15 PM',
        minutes: '5',
        minutes_label: 'minutes',
        status: 'Late',
        note: '15 - 10',
      },
    },
    recordings: {
      ...block,
      checks: [],
      uploads: [{ title: 'Standup', meta: '1 GB', status: 'Done' }],
    },
    links: { ...block, button, status: 'Active', items: [] },
    roles: { ...block, items: [] },
    pricing: block,
    faq: { title: 'FAQ', items: [{ q: 'Why?', a: 'Because.' }] },
    quotes: { ...block, items: [{ text: 'Great', name: 'Mona', role: 'Lead', initials: 'M' }] },
    more: { title: 'More', items: [{ ...block, link: { label: 'See', to: '/features' } }] },
  })
  expect(text).toMatchObject({
    'home.hero.description': 'B',
    'home.hero.primaryTo': '/contact',
    'home.hero.secondaryCta': 'Demo',
    'home.steps.items': [{ title: 'T', body: 'B' }],
    'home.lateness.firstJoinValue': '6:15 PM',
    'home.lateness.minutes': '5',
    'home.recordings.items': [{ title: 'Standup', meta: '1 GB', status: 'Done' }],
    'home.faq.items': [{ question: 'Why?', answer: 'Because.' }],
    'home.testimonials.items': [{ quote: 'Great', name: 'Mona', role: 'Lead', initials: 'M' }],
    'home.learnMore.items': [{ title: 'T', body: 'B', link: 'See', to: '/features' }],
  })
})

it('features: the rooms of the drawing and every part', () => {
  const text = siteTextSchemas.features.parse({
    hero,
    parts: block,
    office: {
      ...block,
      rooms: [
        { name: 'Lobby', tag: 'Public' },
        { name: 'Room A', tag: 'Private' },
      ],
      video: ['Yusuf', 'Nour'],
      presence: '14 online',
      demo: button,
    },
    attendance: { ...block, timeline: [{ label: 'Joined', time: '6 PM' }], status: 'On time' },
    reports: { ...block, metric: '93%', trend: 'up', caption: '8 weeks' },
    schedules: { ...block, days: ['S'] },
    recordings: { ...block, uploads: [{ title: 'Standup', status: 'Done' }] },
    access: { ...block, doors: [{ label: 'Guest', meta: 'expires' }] },
    details: {
      ...block,
      sheet_title: 'Sheet',
      cirvo_title: 'Cirvo',
      items: [{ label: 'L', sheet: 'S', cirvo: 'C' }],
    },
  })
  expect(text).toMatchObject({
    'features.office.mentorRoom': 'Room A',
    // Removed from the content: the built-in name stays.
    'features.office.lounge': undefined,
    'features.office.studentTile': 'Nour',
    'features.parts.attendance.events': [{ label: 'Joined', time: '6 PM' }],
    'features.parts.reports.metric': '93%',
    'features.parts.links.items': [{ label: 'Guest', meta: 'expires' }],
    'features.details.cirvoTitle': 'Cirvo',
  })
})

it('about: values with their meters', () => {
  const text = siteTextSchemas.about.parse({
    hero,
    stats: [{ value: '120+', label: 'teams' }],
    story: { title: 'Story', paragraphs: ['Once.'] },
    beliefs: {
      title: 'Beliefs',
      in_product: 'In the product',
      items: [
        {
          title: 'Honest',
          tagline: 'Short',
          headline: 'Head',
          product: 'P',
          meters: [{ label: 'Idle', value: 20 }],
        },
      ],
    },
    team: { title: 'Team', items: [] },
  })
  expect(text).toMatchObject({
    'about.stats': [{ value: '120+', label: 'teams' }],
    'about.story.paragraphs': ['Once.'],
    'about.values.items': [
      {
        short: 'Short',
        headline: 'Head',
        headlineMuted: '',
        meters: [{ label: 'Idle', value: 20 }],
      },
    ],
  })
})

it('pricing: billing choices and the comparison table', () => {
  const groups = [{ title: 'Members', rows: [{ label: 'Seats', values: ['15', 'yes', 'no'] }] }]
  const text = siteTextSchemas.pricing.parse({
    hero: block,
    period: { label: 'Period', monthly: 'Monthly', yearly: 'Yearly' },
    compare: {
      ...block,
      features_label: 'Features',
      period_label: 'Per month',
      yes: 'Included',
      no: 'Not listed',
      groups,
      note: 'Note',
    },
  })
  expect(text).toMatchObject({
    'pricing.subtitle': 'B',
    'pricing.yearly': 'Yearly',
    'pricing.notListed': 'Not listed',
    'pricing.compare.groups': groups,
  })
})

it('security: pillars, columns and the report button', () => {
  const text = siteTextSchemas.security.parse({
    hero,
    pillars: [block],
    protect: { title: 'Protect', columns: [['A'], ['B']] },
    report: { ...block, button: { label: 'Report', to: 'mailto:security@example.com' } },
  })
  expect(text).toMatchObject({
    'security.pillars': [{ title: 'T', body: 'B' }],
    'security.protect.columns': [['A'], ['B']],
    'security.report.to': 'mailto:security@example.com',
  })
})

it('contact: form labels, sizes and channels', () => {
  const reach = [{ label: 'Phone', value: '+20 10', to: 'tel:+2010' }]
  const text = siteTextSchemas.contact.parse({
    hero,
    form: {
      title: 'Write',
      name: 'Name',
      organization: 'Org',
      phone: 'Phone',
      email: 'Email',
      size: 'Size',
      sizes: ['1-15', ''],
      message: 'Message',
      submit: 'Send',
      sent: 'Sent',
    },
    reach,
  })
  expect(text).toMatchObject({
    'contact.form.teamSize': 'Size',
    'contact.form.sizes': ['1-15'],
    'contact.channels': reach,
  })
})
