import { z } from 'zod'

/**
 * The website pages that also have built-in text. Each schema checks `GET /site/{page}` and gives the
 * text under the keys of our text files (`locales/*.json`), so a page reads both the same way
 * (`useSiteText`). What the backend does not have keeps the built-in text.
 */
const text = z.string()
const heading = z.object({ title: text, text })
const link = z.object({ label: text, to: text })
const hero = heading.extend({ badge: text.default('') })

/** Our lists call the longer text `body`. */
const card = heading.transform((item) => ({ title: item.title, body: item.text }))
const upload = z.object({ title: text, meta: text.default(''), status: text })

const home = z
  .object({
    hero: heading.extend({ primary: link, secondary: link }),
    customers: z.object({ names: z.array(text) }),
    steps: heading.extend({ items: z.array(card) }),
    lateness: heading.extend({
      checks: z.array(text),
      example: z.object({
        start_label: text,
        start: text,
        grace_label: text,
        grace: text,
        join_label: text,
        join: text,
        minutes: text,
        minutes_label: text,
        status: text,
        note: text,
      }),
    }),
    recordings: heading.extend({ checks: z.array(text), uploads: z.array(upload) }),
    links: heading.extend({
      button: link,
      status: text,
      items: z.array(z.object({ title: text, meta: text })),
    }),
    roles: heading.extend({ items: z.array(card) }),
    pricing: heading,
    faq: z.object({
      title: text,
      items: z.array(
        z.object({ q: text, a: text }).transform(({ q, a }) => ({ question: q, answer: a })),
      ),
    }),
    quotes: heading.extend({
      items: z.array(
        z
          .object({ text, name: text, role: text, initials: text })
          .transform(({ text: quote, ...person }) => ({ quote, ...person })),
      ),
    }),
    more: z.object({
      title: text,
      items: z.array(
        heading.extend({ link }).transform((item) => ({
          title: item.title,
          body: item.text,
          link: item.link.label,
          to: item.link.to,
        })),
      ),
    }),
  })
  .transform((page) => ({
    'home.hero.title': page.hero.title,
    'home.hero.description': page.hero.text,
    'home.hero.primaryCta': page.hero.primary.label,
    'home.hero.primaryTo': page.hero.primary.to,
    'home.hero.secondaryCta': page.hero.secondary.label,
    'home.hero.secondaryTo': page.hero.secondary.to,
    'home.clients': page.customers.names,
    'home.steps.title': page.steps.title,
    'home.steps.subtitle': page.steps.text,
    'home.steps.items': page.steps.items,
    'home.lateness.title': page.lateness.title,
    'home.lateness.subtitle': page.lateness.text,
    'home.lateness.points': page.lateness.checks,
    'home.lateness.scheduledStart': page.lateness.example.start_label,
    'home.lateness.scheduledValue': page.lateness.example.start,
    'home.lateness.grace': page.lateness.example.grace_label,
    'home.lateness.graceValue': page.lateness.example.grace,
    'home.lateness.firstJoin': page.lateness.example.join_label,
    'home.lateness.firstJoinValue': page.lateness.example.join,
    'home.lateness.minutes': page.lateness.example.minutes,
    'home.lateness.countedMinutes': page.lateness.example.minutes_label,
    'home.lateness.late': page.lateness.example.status,
    'home.lateness.explanation': page.lateness.example.note,
    'home.recordings.title': page.recordings.title,
    'home.recordings.subtitle': page.recordings.text,
    'home.recordings.points': page.recordings.checks,
    'home.recordings.items': page.recordings.uploads,
    'home.links.title': page.links.title,
    'home.links.subtitle': page.links.text,
    'home.links.cta': page.links.button.label,
    'home.links.ctaTo': page.links.button.to,
    'home.links.active': page.links.status,
    'home.links.items': page.links.items,
    'home.roles.title': page.roles.title,
    'home.roles.subtitle': page.roles.text,
    'home.roles.items': page.roles.items,
    'home.pricing.title': page.pricing.title,
    'home.pricing.subtitle': page.pricing.text,
    'home.faq.title': page.faq.title,
    'home.faq.items': page.faq.items,
    'home.testimonials.title': page.quotes.title,
    'home.testimonials.subtitle': page.quotes.text,
    'home.testimonials.items': page.quotes.items,
    'home.learnMore.title': page.more.title,
    'home.learnMore.items': page.more.items,
  }))

const features = z
  .object({
    hero,
    parts: heading,
    office: heading.extend({
      rooms: z.array(z.object({ name: text, tag: text })),
      video: z.array(text),
      presence: text,
      demo: link,
    }),
    attendance: heading.extend({
      timeline: z.array(z.object({ label: text, time: text })),
      status: text,
    }),
    reports: heading.extend({ metric: text, trend: text, caption: text }),
    schedules: heading.extend({ days: z.array(text) }),
    recordings: heading.extend({ uploads: z.array(upload) }),
    access: heading.extend({ doors: z.array(z.object({ label: text, meta: text })) }),
    details: heading.extend({
      sheet_title: text,
      cirvo_title: text,
      items: z.array(z.object({ label: text, sheet: text, cirvo: text })),
    }),
  })
  .transform((page) => {
    // The drawing has four fixed rooms and two video tiles.
    const [lobby, mentorRoom, lounge, focusRoom] = page.office.rooms
    return {
      'features.hero.badge': page.hero.badge,
      'features.hero.title': page.hero.title,
      'features.hero.subtitle': page.hero.text,
      'features.parts.title': page.parts.title,
      'features.parts.subtitle': page.parts.text,
      'features.office.title': page.office.title,
      'features.office.subtitle': page.office.text,
      'features.office.lobby': lobby?.name,
      'features.office.public': lobby?.tag,
      'features.office.mentorRoom': mentorRoom?.name,
      'features.office.private': mentorRoom?.tag,
      'features.office.lounge': lounge?.name,
      'features.office.proximity': lounge?.tag,
      'features.office.focusRoom': focusRoom?.name,
      'features.office.quiet': focusRoom?.tag,
      'features.office.mentorTile': page.office.video[0],
      'features.office.studentTile': page.office.video[1],
      'features.office.online': page.office.presence,
      'features.office.demo': page.office.demo.label,
      'features.office.demoTo': page.office.demo.to,
      'features.parts.attendance.title': page.attendance.title,
      'features.parts.attendance.subtitle': page.attendance.text,
      'features.parts.attendance.events': page.attendance.timeline,
      'features.parts.attendance.status': page.attendance.status,
      'features.parts.reports.title': page.reports.title,
      'features.parts.reports.subtitle': page.reports.text,
      'features.parts.reports.metric': page.reports.metric,
      'features.parts.reports.trend': page.reports.trend,
      'features.parts.reports.caption': page.reports.caption,
      'features.parts.schedules.title': page.schedules.title,
      'features.parts.schedules.subtitle': page.schedules.text,
      'features.parts.schedules.days': page.schedules.days,
      'features.parts.recordings.title': page.recordings.title,
      'features.parts.recordings.subtitle': page.recordings.text,
      'features.parts.recordings.uploads': page.recordings.uploads,
      'features.parts.links.title': page.access.title,
      'features.parts.links.subtitle': page.access.text,
      'features.parts.links.items': page.access.doors,
      'features.details.title': page.details.title,
      'features.details.subtitle': page.details.text,
      'features.details.sheetTitle': page.details.sheet_title,
      'features.details.cirvoTitle': page.details.cirvo_title,
      'features.details.items': page.details.items,
    }
  })

const about = z
  .object({
    hero,
    stats: z.array(z.object({ value: text, label: text })),
    story: z.object({ title: text, paragraphs: z.array(text) }),
    beliefs: z.object({
      title: text,
      in_product: text,
      items: z.array(
        z
          .object({
            title: text,
            tagline: text,
            headline: text,
            product: text,
            meters: z.array(z.object({ label: text, value: z.number() })).default([]),
          })
          // The backend's headline is one text; ours has a second, softer half.
          .transform(({ tagline, ...item }) => ({ ...item, short: tagline, headlineMuted: '' })),
      ),
    }),
    team: z.object({
      title: text,
      items: z.array(z.object({ initials: text, name: text, role: text, bio: text, status: text })),
    }),
  })
  .transform((page) => ({
    'about.hero.badge': page.hero.badge,
    'about.hero.title': page.hero.title,
    'about.hero.subtitle': page.hero.text,
    'about.stats': page.stats,
    'about.story.title': page.story.title,
    'about.story.paragraphs': page.story.paragraphs,
    'about.values.title': page.beliefs.title,
    'about.values.inProduct': page.beliefs.in_product,
    'about.values.items': page.beliefs.items,
    'about.team.title': page.team.title,
    'about.team.items': page.team.items,
  }))

const pricing = z
  .object({
    hero,
    period: z.object({ label: text, monthly: text, yearly: text }),
    compare: heading.extend({
      features_label: text,
      period_label: text,
      yes: text,
      no: text,
      groups: z.array(
        z.object({
          title: text,
          /** `yes`, `no`, or the text to show; one per plan. */
          rows: z.array(z.object({ label: text, values: z.array(text) })),
        }),
      ),
      note: text,
    }),
  })
  .transform((page) => ({
    'pricing.title': page.hero.title,
    'pricing.subtitle': page.hero.text,
    'pricing.billingLabel': page.period.label,
    'pricing.monthly': page.period.monthly,
    'pricing.yearly': page.period.yearly,
    'pricing.included': page.compare.yes,
    'pricing.notListed': page.compare.no,
    'pricing.compare.title': page.compare.title,
    'pricing.compare.subtitle': page.compare.text,
    'pricing.compare.planFeatures': page.compare.features_label,
    'pricing.compare.monthlyBilling': page.compare.period_label,
    'pricing.compare.groups': page.compare.groups,
    'pricing.compare.note': page.compare.note,
  }))

const security = z
  .object({
    hero,
    pillars: z.array(card),
    protect: z.object({ title: text, columns: z.array(z.array(text)) }),
    report: heading.extend({ button: link }),
  })
  .transform((page) => ({
    'security.badge': page.hero.badge,
    'security.title': page.hero.title,
    'security.subtitle': page.hero.text,
    'security.pillars': page.pillars,
    'security.protect.title': page.protect.title,
    'security.protect.columns': page.protect.columns,
    'security.report.title': page.report.title,
    'security.report.body': page.report.text,
    'security.report.cta': page.report.button.label,
    'security.report.to': page.report.button.to,
  }))

const contact = z
  .object({
    hero,
    form: z.object({
      title: text,
      name: text,
      organization: text,
      phone: text,
      email: text,
      size: text,
      sizes: z.array(text),
      message: text,
      submit: text,
      sent: text,
    }),
    reach: z.array(z.object({ label: text, value: text, to: text.default('') })),
  })
  .transform((page) => ({
    'contact.badge': page.hero.badge,
    'contact.title': page.hero.title,
    'contact.subtitle': page.hero.text,
    'contact.form.title': page.form.title,
    'contact.form.name': page.form.name,
    'contact.form.organization': page.form.organization,
    'contact.form.phone': page.form.phone,
    'contact.form.email': page.form.email,
    'contact.form.teamSize': page.form.size,
    // An empty choice cannot be selected.
    'contact.form.sizes': page.form.sizes.filter((size) => size.trim()),
    'contact.form.message': page.form.message,
    'contact.form.submit': page.form.submit,
    'contact.form.sent': page.form.sent,
    'contact.channels': page.reach,
  }))

export type SiteTextPage = 'home' | 'features' | 'about' | 'pricing' | 'security' | 'contact'

/** The backend's text by the key it has in our text files. */
export type SiteText = Record<string, unknown>

export const siteTextSchemas: Record<SiteTextPage, z.ZodType<SiteText>> = {
  home,
  features,
  about,
  pricing,
  security,
  contact,
}
