import type { SiteContent, SiteValue } from '../api/site.api'

export type SitePath = (string | number)[]

/** `content` with one value replaced; everything else keeps its identity. */
export function setAt<T extends SiteValue>(content: T, path: SitePath, value: SiteValue): T {
  const [key, ...rest] = path
  if (key === undefined) return value as T
  if (Array.isArray(content))
    return content.map((item, index) => (index === key ? setAt(item, rest, value) : item)) as T
  const group = content as SiteContent
  return { ...group, [key]: setAt(group[key] ?? '', rest, value) } as T
}

/** The same shape with every text empty: a new item for a list. */
export function blankLike(value: SiteValue | undefined): SiteValue {
  if (Array.isArray(value)) return value.length ? [blankLike(value[0])] : []
  if (value !== null && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, blankLike(item)]))
  return typeof value === 'number' || typeof value === 'boolean' ? value : ''
}
