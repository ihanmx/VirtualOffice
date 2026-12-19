import { describe, expect, it } from 'vitest'
import { calendarLinks } from './calendarLinks'

describe('calendarLinks', () => {
  it('builds Google, Outlook and Apple subscribe links from the feed URL', () => {
    const links = calendarLinks('https://api.cirvo.app/calendar/feeds/abc.ics', 'HQ sessions')
    expect(links.apple).toBe('webcal://api.cirvo.app/calendar/feeds/abc.ics')
    expect(links.google).toBe(
      'https://calendar.google.com/calendar/r?cid=webcal%3A%2F%2Fapi.cirvo.app%2Fcalendar%2Ffeeds%2Fabc.ics',
    )
    expect(links.outlook).toContain('url=https%3A%2F%2Fapi.cirvo.app')
    expect(links.outlook).toContain('name=HQ%20sessions')
  })
})
