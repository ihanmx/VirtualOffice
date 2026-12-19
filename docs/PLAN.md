# Virtual Office SaaS — Delivery Plan

Source of truth: `Virtual_Office_SaaS_SRS_v1.pdf` (SRS v1.0). This plan turns the SRS into ordered,
checkable work. **Every task must be verified against this plan and [ARCHITECTURE.md](ARCHITECTURE.md)
before it is considered done** (see the checklist at the bottom).

## 1. System overview (SRS §10)

| Layer        | Technology                                                                                                        | Location                           | Responsibility                                                          |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ----------------------------------------------------------------------- |
| Web client   | React + TypeScript + Vite, React Router, TanStack Query, Zustand, Tailwind + shadcn/ui, PixiJS, LiveKit React SDK | `apps/web`                         | UI, 2D world, avatars, controls                                         |
| Core API     | Laravel modular monolith                                                                                          | `apps/api` (later)                 | Auth, orgs, memberships, schedules, attendance, reports, Drive, billing |
| World server | Node.js + Colyseus (WebSockets)                                                                                  | `apps/world`                       | Authoritative movement, presence, proximity, room events                |
| Data         | PostgreSQL, Redis + queue workers                                                                                 | docker-compose                     | Durable data, cache, jobs                                               |
| Media        | LiveKit (or equivalent)                                                                                           | external / container               | Audio, video, screen share, recording                                   |
| Ops          | Docker, GitHub Actions CI/CD                                                                                      | `.github/workflows`, `Dockerfile`s | Build, test, image publish, deploy                                      |

Hard rules carried from the SRS (never violate):

- **Authorization is server-side.** UI hiding is cosmetic only (SRS §3, §12).
- **Tenant isolation.** Every request is scoped to an organization; no cross-org data (SRS §11, §13.2).
- **Avatar movement never goes through the Laravel API**: it goes to the world server over WebSocket (SRS §11).
- **Presence ≠ attendance.** Separate state, separate stores, separate UI labels (SRS §5.4, §7).
- **Client timestamps are never the source of truth** for attendance (Appendix B).
- **UTC for storage; organization timezone for display** (SRS §5.3).
- **Guests never inherit member identity or privileges** (SRS §4.4).
- **Recordings are never public by default** (SRS §8.4).
- **Labels reflect what is measured**: "confirmed connected time", not "worked time" (SRS §5.4).

## 2. Phases

Status legend: ⬜ not started · 🟨 in progress · ✅ done

### Sprint 0 — Foundation (web) 🟨

- ✅ Monorepo layout (`apps/web`, `docs/`), git flow branches (`main`, `develop`, `feature/*`)
- ✅ Vite + React + TS scaffold, path alias `@/`, typed env config
- ✅ Design system tokens from the Figma boards (colours, semantic light theme, typography, radius, effects) — see [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md); shadow values and dark mode pending design confirmation
- ✅ shadcn/ui configuration (`components.json`, primitives install into `shared/components/atoms`)
- ✅ Module-based structure (`shared/` for cross-module code; each module owns api, components, guards, hooks, pages, schema, types, utils)
- ✅ App providers (`AppProviders`, `ReactQueryProvider`, `ThemeProvider`)
- ✅ API services (`ApiClient`, `AxiosConfig`, `responseService`, `tokenService`) + unit tests
- ✅ Router skeleton (`app/router`), `system` module (placeholder home, 404)
- ✅ Vitest + Testing Library, oxlint, Prettier config
- ✅ Dockerfile (multi-stage → nginx), docker-compose, GitHub Actions CI (lint, typecheck, test, build, image → GHCR)
- ✅ UI/UX received (kept locally in `docs/ui/`, not versioned)
- 🟨 Shared atoms/molecules built from the design-system boards (those needed by the auth screens done)

### Website (public pages, docs/ui/01-web) — branch `feature/web-ui`

- ✅ i18n setup (en/ar, RTL) + shared `SiteHeader` (nav, language, theme, sign in / start free)
- ✅ Home: hero section with entrance + ambient motion (respects reduced motion)
- ✅ Home: all sections (clients, steps, lateness, recordings, links, roles, pricing, FAQ, testimonials, learn more, CTA) + shared `SiteFooter`
- ✅ Features page: intro motion, large live office, "Six parts" bento (animated virtual office), details comparison
- ✅ About · Pricing (monthly/yearly toggle, compare table) · Security · Help (search) · Contact (validated form, UI only)
- ⬜ Careers · Privacy · Terms — linked from the footer, no designs yet

### Admin dashboard (docs/ui/02-admin-dashboard) — branch `feature/adminDashboard-ui`, UI only (mock data)

- ✅ Shared `DashboardLayout` (config-driven Sidebar, Topbar, mobile Sheet) reusable by mentor/student
- ✅ Overview: stats, attendance by date (date picker), punctuality chart, review queue, live office, teams
- ✅ UI libraries instead of hand-built widgets: Radix UI, Recharts, react-day-picker + date-fns,
  input-otp, usehooks-ts; forms on react-hook-form + zod resolver
- ✅ Virtual office (shared OfficeScene, call controls, create access link) · Messages (shared ChatPanel)
- ✅ Today’s attendance (shared DataTable on TanStack Table, CSV export, adjust with reason)
- ✅ Schedules (shared WeekCalendar on FullCalendar, new schedule) · Reports (BarChart/TrendChart, email schedule)
- ✅ Members (inline role change, presence, revoke sessions, SMS invite dialog)
- ✅ Students (stats, cohort filter + search, detail card with 4-week heatmap, CSV export)
- ✅ Rooms (six card colours repeat in order for new rooms, new room, access rules)
- ✅ Recordings (Drive connection card, upload states with retry, disconnect confirm)
- ✅ Access links (stats, links table, create link reuses the office dialog, revoke confirm)
- ✅ Audit log (shared Timeline, before → after chips, reasons)
- ✅ Plan & Billing (usage meters, current-plan card, invoices table; payment & PDF are TODO(api))
- ✅ Preferences (attendance policy form with zod, time-zone select, appearance switches bound to
  theme/language, danger-zone delete confirm; save & delete are TODO(api))

### Mentor dashboard (docs/ui/03-mentor-dashboard) — branch `feature/mentor-ui`, UI only (mock data)

Parts repeated from the admin dashboard move to `shared/` (ARCHITECTURE §2) and their text to neutral
i18n namespaces, so both roles render the same components.

- ✅ Shell: shared DashboardLayout with the mentor menu, next-session pill; OrgSwitcher and
  DriveStatusCard moved to shared
- ✅ Home: next-session banner, KPIs, today’s sessions, students needing follow-up (shared clock
  formatting, session colours and an `inverse` button variant)
- ✅ Virtual office: one shared `VirtualOfficeView` (scene, online list, call tiles/controls, create
  access link) renders both roles; office mock shared in `src/mocks`
- ✅ Messages: shared `MessagesView` (ChatPanel + local send) for both roles; chat mock in `src/mocks`
- ✅ My sessions: This week / Next week / Past, session rows (reuse Home’s SessionLabel and state
  badges) with Join, Recording or Details; Details is a TODO (no design)
- ✅ Student attendance: shared `AttendanceTable` (columns per role) and `AttendanceCorrectionDialog`
  (admin saves a correction, mentor sends a request with a reason), KPIs, CSV export
- ✅ Recording: shared `RecordingsView` (Drive card, upload states, disconnect confirm) for both roles;
  recordings mock in `src/mocks`
- ✅ My attendance: punctuality stats, month calendar (react-day-picker, a coloured tile + dot per
  status) and recent sessions with final statuses
- ✅ Preferences: shared `PreferencesView` (policy, appearance & security, danger zone) for both
  roles; preferences schema in `shared/schema`, mock in `src/mocks`

#### Student dashboard (UI only, mock data) — `docs/ui/04-student-dashboard`

Built on the mentor and admin pieces in `shared/`; the student module only holds what is its own.

- ✅ Shell: shared `MemberDashboardLayout` (mentor + student) with the student menu and a
  "Session starts in" `TopbarPill`
- ✅ Office · Messages · Recording · Preferences: thin pages on the shared views
- ✅ My schedule: shared `WeekCalendar` (new optional `date`, `showGrace`, `highlightToday`),
  This week / Next week
- ✅ My attendance: calendar card and recent sessions moved to shared (mentor uses them too), status
  counts, This month / Last month, "Request review" dialog (session + reason; no design)
- ✅ Home: next-session banner, session label and today's sessions panel moved to shared (mentor
  uses them too), KPIs, note from your mentor, new recordings

### Sprint 1 — Specs (SRS §14 week 1)

- ⬜ UX wireframes received and mapped to routes
- ⬜ API contract (OpenAPI) agreed with backend for auth/orgs
- ⬜ Resolve open decisions in §4 below that block Sprint 2
- ⬜ Backend scaffold `apps/api` (Laravel), Postgres + Redis in compose

### Sprint 2 — Auth, organizations, roles, links (SRS §3, §4)

- ✅ `auth` UI (not connected): Sign in, Register your company, Reset password (phone → code → success), responsive
- ✅ `auth` client-side validation (zod schemas: phone per country/E.164, password ≥ 8, OTP 4 digits)
- 🟨 `auth` API layer: sign in / me / sign out connected (contract: [api/auth-contract.md](api/auth-contract.md), served by the MSW mock until the API runs); register + reset password still in `docs/recovery/auth-api-layer.md`
- ✅ `auth` module: phone + password login (E.164), session from `GET /auth/me`, logout, expired session (401/419) → sign in and back; cookie or token mode via `VITE_AUTH_MODE` (FE-1)
- ⬜ Forgot password via OTP (non-enumerating responses, rate-limit messaging)
- 🟨 Organizations: switcher in every dashboard (active org sent as `X-Organization-Id`, cache cleared on switch, role per org); members/roles management still mock
- ⬜ `invitations` / `access-links` module: private, public guest, member invite, passwordless
- ✅ Route guards by auth + role (UX only; server enforces): `RequireAuth`, `RequireRole`, `RedirectIfAuthenticated`

### Sprint 3 — Schedules & attendance events (SRS §5)

- ⬜ `schedules` module: recurring rules, one-off sessions, grace, breaks, exceptions, holidays
- ✅ Attendance event client: join/heartbeat/leave while in the office, one tab counts (Web Locks), offline/online handled (`modules/attendance`, contract `api/attendance-contract.md`, mock engine tested against SRS §13.1)
- ✅ Display lateness/status computed by server: On Time, Late, Absent, Partial, Excused, Pending Review; "Not joined yet" until the session is final (Today's attendance, mentor Student attendance)

### Sprint 4 — Dashboard, reports, CSV (SRS §6)

- ⬜ `dashboard` module: today counts, connected time, punctuality, exceptions, filters
- 🟨 `reports` module: mentor/student reports, trends, session detail (mock); CSV + PDF export done (shared `ExportButton`, see SERVICES_PLAN §4)
- ✅ `attendance` corrections with mandatory reason through `PATCH /attendance/{id}` (audit log is server-side)

### Sprint 5 — 2D world (SRS §7 FR-VO-01..03, 06)

- ✅ `world` module: PixiJS map (top-down, placeholder art), avatars, movement over WebSocket, rooms, presence list; world server `apps/world` (Colyseus), contract `api/world-contract.md`
- ✅ Client prediction + server corrections; server rejects jumps, walls, restricted rooms and speed (tested with a real server)
- ✅ Office per organization: layout templates + rooms edited on the admin Rooms page, applied live (FR-VO-01, FR-VO-03)

### Sprint 6 — Media (SRS §7 FR-VO-04, 05, 07)

- ✅ `media` module: LiveKit proximity audio, meetings, video, screen share, mute/camera/leave (manual test pending)
- ⬜ Media tokens issued by Laravel (short-lived, scoped) — contract `docs/api/media-contract.md`, mocked by MSW

### Sprint 7 — Recording & Google Drive (SRS §8)

- ✅ Drive connection (in the `recordings` module): connect/disconnect, folder selection, connection state — mocked; real OAuth + Google Picker with the Laravel API
- ✅ `recordings` module: consent notice, start/stop, history, upload status (Pending → Uploaded/Failed), manual retry (manual test pending)

### Sprint 8 — Hardening (SRS §11, §12, §14 week 8)

- ⬜ Accessibility pass (keyboard, focus, contrast, labels)
- ⬜ Cross-tenant and permission E2E tests, load tests, monitoring, backups
- ⬜ Pilot checklist

### Realtime & notifications (services plan, service 8)

- ✅ One Reverb connection (laravel-echo + pusher-js) while signed in; private channels authorized by the API
- ✅ Live attendance lists (`attendance.updated`), polling only while disconnected
- ✅ Notifications bell: list, mark read / all read, live push, opt-in desktop alerts (contract `api/realtime-contract.md`)

### Later (P1/P2)

- DMs & channels, custom avatars/furniture/themes, Google Calendar, billing & plans, AI summaries.
  - ✅ Google Calendar: ICS subscription feed ("Add to calendar", `docs/api/calendar-contract.md`);
    API sync later. Chat: UI only until the backend arrives.

## 3. Git flow

- `main`: production releases only; tagged `vX.Y.Z`.
- `develop`: integration branch; all features merge here via PR.
- `feature/<sprint>-<short-name>` off `develop` (e.g. `feature/s2-phone-login`).
- `release/X.Y.Z` off `develop` → merged into `main` + `develop`.
- `hotfix/X.Y.Z` off `main` → merged into `main` + `develop`.
- Conventional commits: `feat(auth): ...`, `fix(world): ...`, `chore(ci): ...`.
- CI must be green before merge; no direct commits to `main` or `develop`.

## 4. Open decisions (SRS §16 + frontend)

| ID     | Decision                                                                                   | Current assumption                                                                                                                                        | Status               |
| ------ | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| SRS-16 | Recording trigger, attendance expectation, Drive ownership, concurrency, market, retention | See SRS §16 recommendations                                                                                                                               | Open (product owner) |
| FE-1   | Token storage                                                                              | Sanctum SPA cookie + CSRF by default; token mode (localStorage + Bearer) with `VITE_AUTH_MODE=token`. Both tested against the mock. Backend team to confirm.   | Decided (to confirm) |
| FE-2   | Brand colours / typography                                                                 | Neutral placeholder tokens until UI/UX is delivered                                                                                                       | Waiting on UI/UX     |
| FE-3   | i18n / RTL                                                                                 | i18next + react-i18next, English + Arabic, `<html dir>` switches to RTL (`src/config/i18n.ts`, `src/locales/`)                                            | Decided              |
| FE-4   | Hosting / deploy target for CD                                                             | CI builds and publishes image to GHCR; deploy step pending                                                                                                | Open                 |

## 5. Definition of Done per task (SRS §17 + plan compliance)

Run this checklist after **every** task:

1. Does the work belong to the current sprint in §2? If not, stop and flag it.
2. Does it break any hard rule in §1?
3. Does it follow [ARCHITECTURE.md](ARCHITECTURE.md): module MVC layout, atomic components, design tokens only (no raw colours), imports through module `index.ts`?
4. `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` all pass.
5. Plan status updated in §2.
6. Work lives on a `feature/*` branch, using conventional commits.
