/** "Chrome on Windows" from a browser's user agent; enough to recognise your own devices. */
export function deviceName(userAgent: string | null | undefined): string {
  const ua = userAgent ?? ''
  const browser =
    [
      ['Edg/', 'Edge'],
      ['OPR/', 'Opera'],
      ['Firefox/', 'Firefox'],
      ['Chrome/', 'Chrome'],
      ['Safari/', 'Safari'],
      ['Postman', 'Postman'],
    ].find(([token]) => ua.includes(token!))?.[1] ?? null
  const os =
    [
      ['Windows', 'Windows'],
      ['Android', 'Android'],
      ['iPhone', 'iPhone'],
      ['iPad', 'iPad'],
      ['Mac OS', 'macOS'],
      ['Linux', 'Linux'],
    ].find(([token]) => ua.includes(token!))?.[1] ?? null
  return [browser, os].filter(Boolean).join(' · ') || ua.slice(0, 40) || '—'
}
