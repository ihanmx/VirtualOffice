import { z } from 'zod'

/** Website page texts from `GET /site/{page}` (only what the pages show). */
const hero = z.object({ badge: z.string().default(''), title: z.string(), text: z.string() })
const block = z.object({
  title: z.string(),
  text: z.string(),
  button: z.object({ label: z.string(), to: z.string() }),
})

export const helpSchema = z.object({
  hero,
  search: z.object({ label: z.string(), placeholder: z.string() }),
  labels: z.object({
    most_read: z.string(),
    results: z.string(),
    /** "{n} articles" */
    count: z.string(),
    /** "… {query} …" */
    no_match: z.string(),
  }),
  topics: z.array(z.object({ id: z.string(), title: z.string(), text: z.string() })),
  articles: z.array(
    z.object({ topic: z.string(), top: z.boolean().default(false), q: z.string(), a: z.string() }),
  ),
  support: block,
})

export const careersSchema = z.object({
  hero,
  values: z.object({
    title: z.string(),
    items: z.array(z.object({ title: z.string(), text: z.string() })),
  }),
  openings: z.object({
    title: z.string(),
    text: z.string(),
    apply: z.string(),
    empty: z.string(),
    items: z.array(
      z.object({
        title: z.string(),
        team: z.string(),
        location: z.string(),
        type: z.string(),
        text: z.string(),
        to: z.string(),
      }),
    ),
  }),
  cta: block,
})

export const termsSchema = z.object({
  hero,
  sections: z.array(z.object({ title: z.string(), paragraphs: z.array(z.string()) })),
  contact: block,
})
