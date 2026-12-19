/**
 * "Subscribe" links for a calendar feed URL. Calendar apps poll the feed themselves, so sessions
 * stay up to date (Google every few hours, Apple/Outlook more often).
 */
export function calendarLinks(feedUrl: string, name: string) {
  const webcal = feedUrl.replace(/^https?:\/\//, 'webcal://')
  return {
    google: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`,
    outlook: `https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(feedUrl)}&name=${encodeURIComponent(name)}`,
    /** Apple Calendar and desktop Outlook open webcal:// links. */
    apple: webcal,
  }
}
