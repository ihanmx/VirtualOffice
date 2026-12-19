# Calendar contract — subscription feed (ICS)

This contract covers SRS §7 FR-VO-10. Decision D: an **ICS subscription feed** per user and organization. There is no Google OAuth and no app verification, and the feed works with Google, Outlook and Apple Calendar.

## 1. Endpoints (Laravel)

All endpoints need the session and `X-Organization-Id`.

- `GET /calendar/feed` → `{ "data": { "url": "https://api…/calendar/feeds/{token}.ics" } }`
  - The first call creates the token. Later calls return the same link.
- `POST /calendar/feed/reset` → `{ "data": { "url": "…new token…" } }`
  - The old token is deleted, so its link answers **404** from then on.

## 2. The feed — `GET /calendar/feeds/{token}.ics`

- **Public**, no session: calendar apps fetch it themselves. The **token is the credential**:
  - at least 160 bits of randomness;
  - stored **hashed** (SRS §12);
  - bound to one user and one organization;
  - rate-limited.
- Response: `Content-Type: text/calendar; charset=utf-8`, an iCalendar (RFC 5545) document. In Laravel, `spatie/icalendar-generator` builds it.
  - Only **that user's** scheduled sessions in that organization: from `schedule_rules`, as RRULEs with the organization time zone (`TZID` + `VTIMEZONE`), plus exceptions.
  - Stable `UID` per rule or session, so edits update the event instead of duplicating it.
  - `SUMMARY` = the session title. `DESCRIPTION` = a link to the app. No other people's data.
  - `X-WR-CALNAME` = `{organization} sessions`, and `REFRESH-INTERVAL` / `X-PUBLISHED-TTL` = `PT1H`.
- Unknown or reset token → **404**.

## 3. App side

- `AddToCalendar` (`apps/web/src/modules/calendar`) appears on *My schedule* (student) and *My sessions* (mentor). It offers:
  - copy the link;
  - Google: `calendar.google.com/calendar/r?cid=webcal://…`;
  - Outlook: `outlook.live.com/calendar/0/addfromweb?url=…`;
  - Apple / desktop: a `webcal://` link;
  - download the `.ics` file;
  - reset the link.
- Google refreshes subscriptions every few hours. The dialog says so.

## 4. Testing without the backend

The MSW mock serves a weekly demo session (Sunday–Thursday, 18:00–21:00) in the organization's time zone. **Download .ics** and open the file to import it.

Google, Outlook and Apple can't reach `localhost`, so the subscribe buttons only work once the API is public.
