# Services Plan — from mock UI to working features

Source: SRS v1.0 (§5–§8, §10–§14) and [PLAN.md](PLAN.md). The UI for every role is built on mock data.
This plan wires real behaviour **before the Laravel API exists**, so that when it arrives we only
switch the mocks off.

## 1. Approach: build against a contract, not against the backend

| Piece | Choice | Why |
| --- | --- | --- |
| REST calls | Existing `ApiClient` (Axios) + TanStack Query hooks in each module's `api/` | Already in the repo; caching, retries, optimistic updates |
| API mocks | **MSW** (already installed) for REST **and** WebSocket, switched by `env.apiMocks` | Real network calls in the browser; turn mocks off and nothing else changes |
| Contract | One zod schema per response in the module's `schema/`; later generated from OpenAPI (`openapi-typescript`) | Mocks and the real API must return the same shape |
| Realtime (chat, notifications, attendance updates) | **laravel-echo + pusher-js** client, which talks to **Laravel Reverb** later | Reverb is Laravel's own WebSocket server; same client for every realtime feature |
| Realtime (2D world) | **Colyseus** client (`colyseus.js`), which talks to the Node world server (`apps/world`) | SRS §10: a separate Node.js world server; Colyseus gives authoritative rooms + state sync |
| Media | **LiveKit** (`livekit-client`, `@livekit/components-react`) | SRS §10; runs locally in Docker (`livekit-server --dev`) without Laravel |
| Error tracking | **Sentry** (`@sentry/react`) | SRS §11 observability; catches media and world errors in the field |

Rule for every service: **interface + mock now, real adapter later.** Pages call hooks; hooks call
the module `api/`; only `api/` knows whether MSW or the real server answers.

Services that are ours (not the Laravel API) are **built for real now**, not mocked:
the world server (`apps/world`, Colyseus) and LiveKit (Docker). Only the token/permission calls
that Laravel will own are mocked.

## 2. Priority order

P0 = SRS initial scope · P1 = SRS later scope · ➕ = not in your list, added because a P0 feature
depends on it.

| # | Service | SRS | Priority | Depends on |
| --- | --- | --- | --- | --- |
| 1 | ➕ Data & realtime foundation | §10 | P0 | — |
| 2 | ➕ Auth session, role guards, org switch | §3, §4 | P0 | 1 |
| 3 | ➕ Attendance events client (join / heartbeat / leave) | §5.2, §5.4 | P0 | 1, 2 |
| 4 | Export CSV & PDF | §6.3 | P0 (CSV) · P1 (PDF) | 1 |
| 5 | 2D office: map, rooms, avatars, movement, presence | §7 FR-VO-01/02/03/06 | P0 | 1, 2 |
| 6 | Video calls & meetings: proximity audio, video, screen share | §7 FR-VO-04/05/07 | P0 | 5 |
| 7 | Recordings + Google Drive | §8 | P0 | 6 |
| 8 | ➕ Notifications (in-app realtime, alert preferences) | §6.3 | P0 | 1 |
| 9 | Live chat: channels & direct messages | §7 FR-VO-08 | P1 | 1, 2 |
| 10 | Google Calendar | §7 FR-VO-10 | P1 | 2 |
| 11 | Later: billing, XLSX, ⌘K search, AI summaries | §2.3 | P1/P2 | — |

## 3. Each service

### 1 · Data & realtime foundation (P0)

- MSW browser worker started in `main.tsx` when `env.apiMocks`; handlers in
  `src/mocks/handlers/<service>.handlers.ts`, mock "server" state in `src/mocks/server/`, reusing the
  existing `src/mocks/*` data as the mock database. (Started with service 2.)
- Query keys per module (`attendanceKeys.today(filters)`), zod-parsed responses, typed errors
  from `responseService`.
- `shared/realtime/`: one Echo instance (auth via the API token), plus `useChannel` /
  `usePresenceChannel` hooks; an MSW WebSocket handler fakes Reverb events in dev.
- Sentry init with tenant and role tags (no personal data).
- **Done when:** one existing page (Members) loads through `api/` → MSW with loading and error
  states, and switching `VITE_API_MOCKS=false` sends real requests.

### 2 · Auth session, guards, organization switch (P0) ➕ — ✅ done against the mock

Contract for the backend team: [api/auth-contract.md](api/auth-contract.md).

**Manual test — pending (to do by the product owner).** Run `npm run dev` in `apps/web`, sign in
with country Egypt (+20), password `password123` (accounts in the contract, §6):

- ⬜ Signed out, open `/admin` → sign-in page; sign in as the student (`1001234563`) → `/student`
- ⬜ As the student, type `/admin` → back to `/student`; refresh → still signed in
- ⬜ Wrong password and unknown phone show the same message; 5 wrong tries lock the phone for 60 s
- ⬜ Pending (`1001234565`) shows a warning, rejected (`1001234566`) an error
- ⬜ Omar (`1001234564`) lands on `/mentor`; switcher → Masar Bootcamp → `/admin`, Admin · Africa/Cairo;
  refresh keeps Masar
- ⬜ Sidebar sign-out icon → sign-in page; `/student` then asks to sign in again
- ⬜ DevTools → Network: login sends `X-XSRF-TOKEN`, no `Authorization` header (cookie mode)
- ⬜ `VITE_AUTH_MODE=token` in `apps/web/.env.local`, restart: same results, requests carry
  `Authorization: Bearer`
- Reset the mock: DevTools → Application → Clear site data

- Restore the auth API layer (`docs/recovery/auth-api-layer.md`), `tokenService` (decision FE-1:
  token in storage vs Sanctum cookie).
- Route guards per role (admin / mentor / student / guest), org switcher writes the active
  organization into every request header; logout + revoke sessions.
- **Done when:** sign-in → the right dashboard by role; wrong role → redirect; mocks cover
  unregistered phone, wrong password, rate limit.

### 3 · Attendance events client (P0) ➕

The product's differentiator (SRS §2.4); the dashboards already display its results.

- Client sends `joined`, `heartbeat` (server-defined interval), `left`; reconnects send
  `reconnected`. **The server stamps the time** (Appendix B: client time is never the truth).
- Page Visibility + `navigator.onLine` for disconnect hints; a `BroadcastChannel` lock so several
  tabs count once (SRS §5.4).
- Live status updates on Today's attendance via the realtime channel.
- **Done when:** the SRS §13.1 cases pass against the mock (6:07 PM → On time, 6:15 PM → Late 5 min,
  reconnect not double-counted).

**✅ Done against the mock.** Contract: [api/attendance-contract.md](api/attendance-contract.md).
Built differently from the bullets above: the client sends only join / heartbeat / leave (the
server derives disconnect and reconnect from gaps); one tab counts through the Web Locks API;
the lists refresh live over the realtime channel (service 8), polling every 15 s only while disconnected.
The mentor and student **My attendance** pages still use mock data (their endpoint comes later).

**Manual test — pending.** Accounts in `docs/api/auth-contract.md` §6. The demo accounts Omar,
Yusuf and Nour have a live 4-hour "Frontend cohort" session today, starting at the top of the hour.
In the browser console: `voMock.attendance.startSessionMinutesAgo(15)` moves it to 15 min ago,
`voMock.attendance.reset()` clears today's events.

- ⬜ Student (`1001234563`): console `voMock.attendance.startSessionMinutesAgo(15)`, open Office →
  green "Attendance is counting"
- ⬜ Second tab on Office → "Counted in another tab"; close the first tab → the second counts
- ⬜ Admin (`1001234561`, sign out the student first) → Today's attendance: Nour Khalil is
  **Late, 5 min**; Omar / Yusuf show **Not joined yet** (not Absent)
- ⬜ Repeat with `startSessionMinutesAgo(7)` → Nour **On time, 0 min**
- ⬜ Student in Office, DevTools → Network → Offline for 2+ min, back Online → badge goes
  "Offline — reconnecting" then counting; admin sees 1 disconnect, time not doubled
- ⬜ Admin: Adjust Nour → Excused with a reason → "Corrected by Sara Al-Amri" under the badge
- ⬜ Mentor (`1001234562`) → Student attendance shows students only, no Adjust allowed on the server
- ⬜ Lists refresh by themselves within 15 s

### 4 · Export CSV & PDF (P0 CSV, PDF added) — ✅ done (CSV + print-to-PDF)

Built: shared `ExportButton` (menu: CSV / PDF) fed by one `ExportDocument` (columns + rows) per
page, on Today's attendance, Students, Reports, the mentor's Student attendance and both My
attendance pages. Invoice PDFs stay `TODO(api)` (they come from the billing provider).

**Manual test — pending.** Sign in as the admin (`1001234561`, see `docs/api/auth-contract.md` §6):

- ⬜ Today's attendance → Export → CSV: preview, Copy, Download; the file opens in Excel with
  Arabic intact (switch the app to Arabic first)
- ⬜ Export → PDF: print dialog → "Save as PDF"; header shows title, date, organization, time zone,
  generated time; columns repeat on every page
- ⬜ Arabic: same PDF is right-to-left with translated statuses
- ⬜ Filters (team / role / status) change what is exported
- ⬜ Reports: CSV has separate `sessions_attended` / `sessions_scheduled`; the PDF shows "4 / 5"
- ⬜ Students, mentor Student attendance (`1001234562`), My attendance (mentor and student
  `1001234563`, This month / Last month)

| Format | Technology | Notes |
| --- | --- | --- |
| CSV | **papaparse** `unparse` (already used) + UTF-8 BOM so Excel shows Arabic | Org time zone, role-filtered columns (SRS §6.3 data minimisation) |
| PDF (now) | **react-to-print** + a print stylesheet | The browser renders it, so Arabic shaping and RTL are correct; user saves as PDF |
| PDF (with API) | Server-side: Laravel + **Browsershot** (headless Chromium) | Needed for emailed reports and invoices; same layout as the print view |
| XLSX (later) | **SheetJS** | Only if asked for (SRS: "XLSX can be added") |

- One shared `ExportMenu` (CSV / PDF) on Today's attendance, Reports, Students, Student attendance,
  My attendance; invoices get PDF.
- **Done when:** exports open correctly in Excel/Sheets in both languages; the PDF has header,
  filters, period and time zone.

### 5 · 2D office: map, rooms, avatars, movement (P0)

| Part | Technology |
| --- | --- |
| Rendering | **PixiJS v8** + **@pixi/react** |
| Maps | Authored in **Tiled** (JSON tilemaps: floors, walls, room zones, spawn points) |
| Camera | **pixi-viewport** (drag, zoom, follow your avatar; "Reset view" button) |
| Click-to-move | **easystar.js** path-finding on the collision grid; WASD / arrow keys |
| World server | **Node + Colyseus** in `apps/world` — authoritative positions, room entry rules, proximity groups |
| Client sync | Client prediction + server reconciliation; other avatars interpolated |

- Server rejects moves into locked rooms or outside bounds (SRS §13.4); presence (online / away /
  in meeting) is separate from attendance.
- "You are in Lobby", online list and room badges come from world state instead of mocks.
- **Open decision:** the designs show an **isometric** render; isometric needs depth sorting and
  isometric tiles (more art work) — top-down is faster. Confirm before starting.
- **Done when:** two browsers see the same positions; a crafted move into a private room is
  refused.

**✅ Done (top-down, placeholder art).** Contract: [api/world-contract.md](api/world-contract.md).
Decided: top-down first. Built differently from the table above: PixiJS is driven directly (one
canvas + game loop) instead of `@pixi/react`; the map comes from the server on join (Tiled JSON in
`apps/world/maps`), so `apps/web` imports no server code. Proximity groups come with media (service 6).
Not yet: away / in-meeting presence states, avatar art, who is inside each room on the Rooms page.

**✅ Office per organization (FR-VO-01, decided: template + rooms).** Three layout templates (Small
team, Bootcamp, Large office); on the admin Rooms page an organization picks one and renames / sets
access / adds / removes rooms in the template's areas. Laravel stores it and pushes it to the world
server's internal API, which applies it live (mocked: the browser forwards to it). Drag-and-drop map
editing and furniture / themes stay P1 (FR-VO-09).

**Manual test — pending.** `apps/world` running. Admin (`1001234561`) → Rooms; student
(`1001234563`) in the Office in another window:

- ⬜ Rooms shows the Small team rooms; switch layout to Bootcamp → confirm → the student's map changes at once
- ⬜ Access rules on a room: rename it, set Private → the student can't enter it any more (if inside, moved to the lobby)
- ⬜ Remove a room → New room offers that area again; create a room there
- ⬜ Omar (`1001234564`) as admin of Masar Bootcamp: a different office than Mentorship HQ

**Manual test — pending.** Two terminals: `apps/world` → `npm run dev` (ws://localhost:4000), and
`apps/web` → `npm run dev`. Use two browsers or one normal + one private window (two people).

- ⬜ Student (`1001234563`) → Office: the live map replaces the picture; "You are in Lobby"
- ⬜ Mentor (`1001234562`) in the other window → Office: both see each other on the map and in
  the Online list
- ⬜ Arrow keys / WASD walk (hold to keep walking); walls stop you; the other window sees it move
- ⬜ Click a spot in another room → the avatar walks there through the door; "You are in …" updates
- ⬜ Student tries to walk into **Mentor desks** (bottom right) → stopped at the door; the mentor can enter
- ⬜ Drag to pan, scroll / pinch to zoom, "Reset view" recentres on you
- ⬜ Open the office in a second tab of the same browser → the first shows "Office open in another tab"
- ⬜ Stop the world server → "Office world offline — retrying" and the picture; start it again →
  the live map comes back by itself

### 6 · Video calls & meetings (P0)

- **LiveKit**: one LiveKit room per workspace area; the world server tells the client who is "near".
  The client subscribes to those participants' audio (proximity audio) and unsubscribes when they
  walk away.
- Meeting rooms: walking into a meeting zone joins its LiveKit room → video tiles, screen share,
  mute / camera / leave (the existing `CallTiles` / `CallControls` get real tracks).
- ➕ Pre-join device check: mic/camera picker, permission errors explained (SRS §11 browser
  support).
- Tokens: short-lived, scoped, **issued by Laravel** later; now a tiny dev endpoint in
  `apps/world` signs them with `livekit-server-sdk`.
- Guest links: limited permissions from the link (mic/camera/screen/chat switches already in the UI).
- **Done when:** audio fades in/out with distance, screen share works in Chrome/Edge/Firefox/Safari,
  denied permissions show a clear message.

**✅ Built** (branch `feature/s6-world`, contract `docs/api/media-contract.md`):

- One LiveKit room per organization, with `autoSubscribe: false`. The audience comes from the world
  (`modules/world/utils/proximity.ts`): the same meeting room, or within 3 tiles in open space. You
  subscribe and unsubscribe as people come and go.
- `modules/media`: `MediaSession` (livekit-client), `useOfficeCall`, `VideoTrack`,
  `MediaStatusBadge`. `CallControls` now drives the mic, camera and screen share; `CallTiles` shows
  video, speaking and muted states.
- Tokens: `POST /media/token`, issued by Laravel. The MSW mock signs it with the LiveKit `--dev`
  keys. LiveKit runs in `docker-compose` (`livekit` service).
- Not built yet: the pre-join device picker and guest-link permissions (P1). Recording is service 7.

**Pending manual test** (`docker compose up livekit world`, `npm run dev` in `apps/web`, two
browsers/users):

- ⬜ Walk next to the other person → you hear each other; walk more than 3 tiles away → the audio stops
- ⬜ Both enter the same meeting room → you hear each other anywhere in the room; someone outside doesn't
- ⬜ Camera on → your tile and their tile show video; screen share → shown in your tile for them
- ⬜ Speaking ring and "muted" label update live
- ⬜ Block the camera permission → "Camera or microphone blocked"
- ⬜ Stop LiveKit → "Calls unavailable", the call buttons are disabled
- ⬜ Screen share in Chrome, Edge, Firefox and Safari

### 7 · Recordings + Google Drive (P0)

- Recording: **LiveKit Egress** (room composite) → temporary storage (S3 / MinIO) → Laravel queue
  job uploads to Drive with resumable upload, retries with backoff, no duplicates (SRS §8.2–8.4).
- Consent: a visible recording notice to everyone when recording starts (preference already in the UI).
- Drive connection: OAuth 2.0 **done by Laravel** (refresh tokens encrypted server-side, minimal
  scope `drive.file`). The frontend only redirects to the connect URL and shows Connected / Expired /
  Error.
- Folder choice: **Google Picker API**, which works with the `drive.file` scope.
- Upload states (Pending, Uploading, Retrying, Uploaded, Failed + manual retry) arrive over the
  realtime channel. The table and badges already exist.
- **Now (mock):** MSW simulates an upload going Pending → Uploading (progress) → Uploaded or Failed.
  The recording itself can be tested for real with the local LiveKit Egress.
- **Done when:** the SRS §13.3 cases pass on the mock; after the API, against a test Drive.

**✅ Built** (mock pipeline, contract `docs/api/recordings-contract.md`):

- `modules/recordings`: `RecordingsPanel` (live list + Drive card + folder dialog) on all three
  Recordings pages; `useOfficeRecording` + `RecordingNotice` in the office. Admins and mentors
  record the room they stand in; admins manage Drive and retry; everyone else sees the states.
- Recording notice to everyone in that room through the world server (`recordings` in the room
  state, set by Laravel via the internal API), so it works across browsers.
- MSW worker simulates Pending → Uploading → Uploaded / Retrying / Failed, with admin alerts.
  Tests: `mocks/server/recordings.test.ts` (§13.3), `apps/world` room test.
- Not built yet: real capture (LiveKit Egress), real Google OAuth + Picker — both with the Laravel API.

**Pending manual test** (world server + web app; Sara = admin, Yusuf = mentor, Nour = student):

- ⬜ Sara and Nour in the same room (two browsers); Sara presses Record → both see "This room is
  being recorded · Sara Al-Amri"; Nour's Record button is disabled
- ⬜ Someone in another room doesn't see the notice; walking in shows it
- ⬜ Sara stops → notice gone; Recordings page (Sara's browser): Queued → Uploading % → Uploaded,
  "Open in Drive"
- ⬜ Record twice more → the 2nd one shows Retrying "Attempt 1 of 5", then Uploaded
- ⬜ Change folder to "Recordings full" → next upload Failed "Drive storage is full" + bell alert;
  change the folder back → Retry → Uploaded
- ⬜ Disconnect Drive → new recordings "Waiting for Google Drive"; Connect → they upload
- ⬜ Yusuf (mentor) can record; on Recordings he sees no Drive buttons and no Retry; Nour the same

### 8 · Notifications (P0) ➕

- In-app: the bell gets a list (Radix Popover) fed by a private realtime channel. Events: lateness
  alerts, review requests and decisions, upload failures, schedule changes.
- Browser notifications (Notification API) only after the user opts in.
- Email summaries and their schedule are server-side (Laravel mail + queue); the frontend keeps the
  existing "Email schedule" settings.

**✅ Done against the mock, with the realtime foundation (service 1).** Contract:
[api/realtime-contract.md](api/realtime-contract.md). `services/realtime` (laravel-echo + pusher-js →
Reverb), `shared/hooks/useRealtime`, `modules/notifications` (bell). Attendance lists update live
(polling only while disconnected). MSW mocks Reverb's Pusher protocol; events reach the other tabs of
the browser through a BroadcastChannel. Email summaries remain server-side.

**Manual test — pending.** One browser, two tabs (each tab can be a different person in the mock;
a new tab starts with the current sign-in — use the sidebar sign-out to switch person):

- ⬜ Tab A: admin (`1001234561`) → Today's attendance; bell shows 2 unread; console
  `voMock.attendance.startSessionMinutesAgo(15)`
- ⬜ Tab B: sign out, student (`1001234563`) → Office ("Attendance is counting")
- ⬜ Tab A, without reloading: Nour's row turns **Late** within a second; bell gets
  "Nour Khalil is 5 min late"
- ⬜ Tab B bell: "You were 5 min late"
- ⬜ Tab A: Adjust Nour → Excused + reason; Tab B bell: "Your attendance was changed to Excused"
- ⬜ Mark one / Mark all as read; reload → stays read
- ⬜ "Turn on desktop alerts" → allow; switch away from tab B, trigger a correction in tab A → a
  desktop alert appears
- ⬜ Arabic: notification texts and times ("منذ ساعتين") translated

### 9 · Live chat: channels & direct messages (P1)

- **Laravel Reverb** through Echo: private channel per conversation, presence channel for
  "online" and typing.
- Optimistic send (TanStack Query), message history with cursor pagination, unread counts on the
  sidebar badge, read receipts.
- **@tanstack/react-virtual** for long histories; links sanitised; attachments later.
- **Now (mock):** MSW WebSocket handler echoes messages and fakes replies/typing; a
  `BroadcastChannel` makes two tabs talk to each other for testing.

### 10 · Google Calendar (P1)

- Two options — **decision needed**:
  1. **ICS subscription feed** (per-user signed URL): no OAuth, works with Google/Outlook/Apple;
     read-only and Google refreshes it slowly (hours).
  2. **Google Calendar API sync** (OAuth `calendar.events`, done by Laravel): sessions appear as
     events and change at once; needs Google app verification.
- Recommended: ICS first (cheap, covers all calendars), API sync later.
- Frontend: "Add to calendar" on My schedule / My sessions, connection card in Preferences.

**✅ Built — ICS feed chosen** (contract `docs/api/calendar-contract.md`):

- `modules/calendar`: `AddToCalendar` on *My schedule* (student) and *My sessions* (mentor):
  private link + copy, Google / Outlook / Apple subscribe links, download `.ics`, reset link.
- MSW serves a demo weekly feed per user + organization; reset revokes the old link.
- Not built: Google Calendar API sync (later, if instant updates are needed).

**Pending manual test** (web app only):

- ⬜ Nour → My schedule → Add to calendar → a link appears; Copy works
- ⬜ Download .ics → open it → Calendar shows "Frontend cohort" Sun–Thu 18:00–21:00 (Riyadh time)
- ⬜ Reset link → confirm → a new link; the old link no longer downloads
- ⬜ Yusuf → My sessions → same button works; Arabic UI reads right-to-left

### 11 · Later (P1/P2)

Billing (provider after market decision, SRS §10.2), XLSX, ⌘K search (**cmdk**) for the top-bar
search, AI summaries and transcripts (from recordings), custom avatars / furniture / themes.

## 4. Decisions needed before starting

| # | Decision | Recommendation |
| --- | --- | --- |
| D1 | Token storage (FE-1) | Sanctum httpOnly cookie |
| D2 | World engine | Colyseus on Node |
| D3 | Map style | Top-down first; isometric if art is ready |
| D4 | PDF | Print view now; Browsershot with the API |
| D5 | Recording topology (SRS §16) | Host starts it; LiveKit room-composite egress |
| D6 | Calendar | ICS feed first |
| D7 | Chat transport | Laravel Reverb (not the world server) |

## 5. Branches

One `feature/s-<service>` branch per service off `develop`, in the order of §2, with a commit per
working step and PLAN.md updated as each lands.
