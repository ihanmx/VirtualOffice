# Next front-end tasks: plan and handover

Written 2026-12-23. Audience: the project owner, and the Claude session that continues the work.
Paths are relative to `apps/web/src/` unless they start with `docs/`.

## 1. Order and models

Work is split into four conversations so each one stays on one model. Change model with `/model`.

| Conversation | Tasks                                                                                               | Model      | Why this model                                               |
| ------------ | --------------------------------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------ |
| A ✅ Done    | 1 Help page · 10 Careers and Terms pages · 2 Suspend/deactivate members · 3 Dismiss review requests | Sonnet 5.6 | Known endpoints; every piece has a pattern to copy           |
| B ✅ Done    | 4 Session details · 5 Attendance timeline                                                           | Opus 5.6   | Two modules share one dialog; the split needs judgement      |
| C ✅ Done    | 6 Delete account/export data · 7 Organization settings · 8 Audit log filters · 9 Direct messages    | Sonnet 5.6 | Contained work inside existing pages                         |
| D ✅ Done    | 11 Join the session's room · 12 Website text from the backend                                       | Opus 5.6   | Touches the 2D world, and data whose shape differs from ours |

Haiku 5.5 is only worth using for small wording changes. No task here needs Fable 5.2.

One branch and one commit per conversation (`feature/help-and-members`, `feature/session-details`,
`feature/account-and-settings`, `feature/join-room-and-site-text`). Tasks 11 and 12 can each be a commit.

**On hold, do not work on them (owner, 2026-12-23):** choosing an avatar, and office furniture and
themes. Their notes are kept at the end of section 3.

## 2. Rules for every task

1. **Reuse first, never repeat code.** Look in `shared/` and at the closest existing page before
   writing anything. Same pattern as the other pages. A component moves to `shared/` only when a
   second module needs it.
2. **Structure** (`docs/ARCHITECTURE.md`): only `api/` uses `ApiClient`; hooks own queries and
   mutations; modules import each other only through `index.ts`; one folder per component.
3. **Every action shows its state:** skeleton while loading, spinner or pulsing row while saving,
   success toast, readable error that keeps what the user typed, and an empty state. Use the
   mutation `meta` (`pending`, `success`, `error`, `silent`); do not write new toasts by hand.
4. **Performance:** no request until its dialog or page opens; reuse query keys so data is fetched
   once; patch the cache or invalidate only the affected keys; load lists page by page.
5. **English and Arabic** text for everything, right-to-left safe (logical classes `ms-`, `pe-`,
   `start-`), all six Arabic plural forms, usable at 390 px and in dark mode.
6. **Only core tests:** the tests named in each task. Run typecheck, lint, format check and tests
   **once, before the commit**. No repeated re-checking and no extra browser runs unless a task
   changes layout in a way tests cannot show.

### Shared pieces to use

- Molecules: `Modal`, `ConfirmDialog`, `ReasonField`, `PendingCard`, `LoadMore`, `EmptyPanel`,
  `Panel`, `StatusBadge`, `Timeline`, `SegmentedControl`, `SwitchRow`, `PersonCell`, `FormField`,
  `Alert`, `SearchField`, `AuditEntryContent`
- Others: `AsyncContent` (loading, error, empty), `DataTable` (`rowClassName` for pending rows)
- Hooks and helpers: `usePagedList`, `showServerErrors`, `formatDate`, `formatDateTime`,
  `toAuditEntry`
- Examples to copy: `modules/platform/components/ReviewDialog` (decision with a reason),
  `modules/admin/hooks/useTeamsPage.ts` (pending state and cache updates), `PlansPage` (dialog that
  stays usable after a failure)

## 3. Tasks

`{org}` is the organization path that `organizationContext.path()` already adds.

### Conversation A (Sonnet 5.6)

#### 1. Help page (the website's support page) — ✅ Done (2026-12-23)

- **Now:** `/help` shows fixed text. Articles cannot be opened, search checks titles only, and
  topics do nothing. The "Contact support" button leads to `/contact`, which **already sends**
  messages to the backend. The backend has no separate support-ticket endpoint.
- **Result:** real articles with answers that open, search in questions and answers, topics that
  filter the list and show real counts.
- **Endpoint:** public `GET /site/help?locale=en|ar`, returns `data.content`:
  `hero{badge,title,text}`, `search{label,placeholder}`,
  `labels{most_read,results,count:"{n} articles",no_match:"… {query} …"}`,
  `topics[{id,title,text}]`, `articles[{topic,top,q,a}]` (17 now, 5 marked `top`),
  `support{title,text,button{label,to}}`. Topic ids: `start office attendance reports drive account`.
- **Files:** `modules/website/pages/HelpPage.tsx`, `api/website.api.ts`, new `hooks/useSiteContent.ts`.
- **Reuse:** the query in `components/PlanCards` as the pattern; take the accordion out of
  `components/FaqSection` into one component used by both. Make `useSiteContent(page, schema)`
  general, because task 12 uses it for the other pages.
- **States:** skeleton for the list while loading; on failure an error with "Try again", while the
  contact block stays visible; `no_match` text for an empty search. Show `top` articles until the
  visitor searches or picks a topic. Links from the content go through known routes only.
- **Tests:** searching finds a word that is only in an answer; choosing a topic filters the list.

#### 2. Suspend, deactivate and reactivate members — ✅ Done (2026-12-23)

- **Endpoint:** `PUT {org}/members/{membership}` with
  `{status: active|suspended|deactivated, reason?}` (reason up to 500 characters).
  `membersApi.update` already accepts both.
- **Files:** `modules/admin/hooks/useMembers.ts` (`useMemberActions`), `components/MembersTable`,
  `pages/MembersPage.tsx`.
- **Reuse:** `ConfirmDialog` with `ReasonField`; the `MEMBER_CHANGE` mutation key, so the row
  already pulses while saving.
- **Details:** active members get Suspend and Deactivate; suspended and deactivated get Reactivate;
  invited members get neither. Admins cannot change their own status. Say in the dialog what
  happens (deactivated members lose access, their attendance history stays). Keep the dialog open
  with the error if it fails.
- **Tests:** suspending sends the status and reason; your own row has no such action.

#### 3. Dismiss attendance review requests — ✅ Done (2026-12-23)

- **Now:** admins can correct a record but cannot close a request without changing it.
- **Endpoint:** `POST {org}/correction-requests/{id}/dismiss {reason?}`.
  `attendanceApi.dismissRequest` exists and nothing calls it.
- **Files:** `modules/attendance/hooks/useCorrectAttendance.ts` (add the mutation beside it),
  `modules/admin/pages/TodayAttendancePage.tsx`, `modules/admin/components/ReviewQueue`.
- **Reuse:** `useCorrectionRequests('pending')` (the menu badge already loads it, so no extra
  request), `ConfirmDialog`, `ReasonField`, and the existing correction dialog.
- **Details:** show who asked, why, and for which session, with **Correct** and **Dismiss**. The
  list and the menu badge update after either one. Requests can be for days other than today, so do
  not match them only against today's rows.
- **Tests:** dismissing sends the reason and the request leaves the list.

#### 10. Careers and Terms pages — ✅ Done (2026-12-23)

Do this right after task 1, because it uses `useSiteContent`.

- **Decision:** the owner asked for both pages. There is no design, so build them from the website's
  existing sections.
- **Endpoint:** public `GET /site/careers` and `GET /site/terms` with `?locale=en|ar`.
  - Careers: `hero{badge,title,text}`, `values{title,items[{title,text}]}`,
    `openings{title,text,apply,empty,items[{title,team,location,type,text,to}]}`,
    `cta{title,text,button{label,to}}`. `to` is a `mailto:` address.
  - Terms: `hero`, `sections[{title,paragraphs[]}]`, `contact{title,text,button{label,to}}`.
- **Files:** `modules/website/pages/{CareersPage,TermsPage}.tsx`, `modules/website/routes.tsx`. The
  addresses `paths.web.careers` and `paths.web.terms` exist but have no route.
- **Reuse:** `PageIntro`, `SectionHeading`, `CtaSection` and `ValuesSection` where they fit.
- **Links:** the footer (`SiteFooter`) already links to both, and today those links lead nowhere. Also
  link the terms in the company sign-up checkbox (new tab, so the form is not lost). The footer's
  Privacy link has no page and the backend has no text for it: leave it and tell the owner.
- **States:** skeleton while loading, error with "Try again". There is no built-in text to fall back
  to, and legal text must not be invented. No open roles: show the `empty` text.
- **Safety:** allow only `mailto:` and known pages as link targets.
- **Tests:** Careers shows `empty` when there are no roles; Terms shows its sections.

### Conversation B (Opus 5.6)

#### 4. Session details and recording — ✅ Done (2026-12-23)

- **Now:** in `modules/mentor/pages/MySessionsPage.tsx` the **Details** button does nothing, and the
  **Recording** button has a TODO for opening that session's recording.
- **Endpoint:** `GET {org}/scheduled-sessions/{id}` (session with its room and recordings).
- **Files:** `modules/schedule/{api/sessions.api.ts,hooks}`, `modules/mentor/pages/MySessionsPage.tsx`.
- **Result:** a dialog with time, room, status and recordings. Load it only when opened. Look at how
  the Recordings page opens a recording and use the same way.
- **Test:** clicking Details opens the dialog with that session's room.
- **As built:** every session has **Details**, past ones too, and its recordings open in Drive from the
  dialog. The separate **Recording** button was removed: the sessions list does not say whether a
  recording exists, so it never appeared.

#### 5. Attendance record timeline — ✅ Done (2026-12-23)

- **Endpoint:** `GET {org}/attendance/{id}` (join/leave timeline, status, lateness, corrections).
  Allowed for **organization admins and the member themself**. Mentors get an error for their
  students' records, so do not show them the button.
- **Files:** `modules/attendance/api/attendance.api.ts`, a hook and dialog in `modules/attendance`,
  used by the admin's Today page and the student's and mentor's own attendance pages.
- **Reuse:** `Modal`, `Timeline`, `AttendanceBadge`, `AsyncContent`. Share the dialog layout with
  task 4 if it is really the same; keep them separate if sharing needs many options.
- **Wording:** "confirmed connected time", never "worked time". Times are in the organization's
  timezone.
- **Test:** the response becomes the right ordered timeline, including a correction.
- **As built:** **Details** on the admin's Today rows and on the student's and mentor's own recent
  sessions, only when a record exists. The documentation calls `events` a string; the API sends
  `[{type, occurred_at, connection_id}]` with `joined` and `left` (read once with the organization
  admin test account). Unknown types show as "Other connection event".

### Conversation C (Sonnet 5.6)

#### 6. Download my data and delete my account — ✅ Done (2026-12-23)

- **Endpoints:** `GET /me/export` (plain JSON, **no `data` envelope**);
  `DELETE /me?password=…` (409 last admin of an organization, 422 wrong password, 429 too many tries).
- **Files:** beside `modules/auth/components/AccountSecurityPanel`; one panel used in every role's
  preferences.
- **Reuse:** the file download used for the attendance CSV, `ConfirmDialog` (danger tone),
  `showServerErrors`.
- **Details:** deletion asks for the password and explains that it cannot be undone. Show 409 as
  "hand over your organization first". Hide it for platform admins (the backend refuses). After
  success clear the session and cache like sign-out does. The documentation puts the password in the
  address, where server logs can keep it: ask the backend to accept it in the body.
- **Tests:** a wrong password keeps the dialog open with the error; success signs the user out.
  **Never run a real deletion**, use mocks.
- **As built:** a **Your data** panel in every role's preferences. The password still travels in the
  address, because that is all the API accepts.

#### 7. More organization settings — ✅ Done (2026-12-23)

- **Endpoint:** `PATCH {org}` for `two_factor_required`, `recording_retention_days`,
  `attendance_retention_days`, `ai_transcripts` (only when `ai_transcripts_available` is true).
  Confirm the exact nesting and limits in Postman before writing the schema.
- **Files:** `modules/auth/hooks/useOrganizationPreferences.ts`, `shared/schema/preferences.schema.ts`,
  `shared/components/organisms/{PreferencesView,AttendancePolicyPanel,AppearanceSecurityPanel}`.
- **Reuse:** `SwitchRow`, `FormField` and the page's existing save flow.
- **Details:** explain that a shorter retention period deletes older data, and confirm it. Warn that
  requiring two-step sign-in affects every member.
- **Test:** changed settings are sent with the right names and nothing else changes.
- **As built:** a **Data and sign-in rules** panel, for admins only. Save now sends only what changed.
  The documentation gives no limits, only the examples 1 (recordings) and 30 (attendance); the form uses
  them as minimums and sets no maximum. The saved periods are read from `settings` in `GET {org}`, which
  the documentation shows empty: if the API does not send them, the fields are empty.

#### 8. Organization audit log: filters and older entries — ✅ Done (2026-12-23)

- **Now:** only the latest 50 entries.
- **Endpoint:** `GET {org}/audit-logs?action,actor_user_id,from,to,page`.
- **Files:** `modules/admin/{api/auditLogs.api.ts,hooks/useAuditLog.ts,pages/AuditLogPage.tsx}`.
- **Reuse:** `modules/platform/hooks/usePlatformAuditLog.ts` and `PlatformAuditLogPage.tsx` already do
  the action filter and "load more". Move the common part to `shared/` and use it in both.
- **Test:** choosing an action requests only that action.
- **As built:** filters for action, person and dates. The API has no list of actions, so the filter
  offers those in the entries loaded so far.

#### 9. Start a direct message — ✅ Done (2026-12-23)

- **Endpoint:** `POST {org}/conversations {membership_id}` opens or creates the conversation.
  `chatApi.direct` exists and nothing calls it.
- **Files:** `modules/chat/hooks/useChat.ts` and the chat page. `modules/admin/components/MemberPicker`
  moves to `shared/` if it fits (second user).
- **Check first:** which roles may read the member list. If students cannot, offer only people the
  API gives them.
- **Details:** "New message" button, choose one active person (not yourself), spinner on that person,
  then the conversation opens.
- **Test:** choosing a person opens the returned conversation.
- **As built:** only admins may read the member list. Mentors choose from their students and students
  from their mentors (`GET {org}/mentorship`). `MemberPicker` ticks several people, so only its search
  and list moved to `shared/` (`PeopleList`).

### Conversation D (Opus 5.6)

#### 11. Join opens the session's own room — ✅ Done (2026-12-23)

- **Now:** Join in `MentorHomePage`, `MySessionsPage` and `StudentHomePage` only opens the office.
- **Work:** one shared "join session" action that passes the room to the office (address parameter),
  and the office moves the person to that room. A session without a room opens the office as now. Tell
  the user if the room is locked or missing.
- **Test:** Join passes the session's room; without a room it opens the office.
- **As built:** Join opens `…/office?room=<id>` (`officeAddress` in `modules/world`). The world server only
  accepts single steps, so the person **walks** from the entrance to the room; pressing a key or clicking
  the floor cancels that. With several offices, the one that has the room opens. A locked, missing or
  unreachable room shows a message above the office. Nothing moves while the world server is offline.

#### 12. Website text from the backend — ✅ Done (2026-12-23)

- **Why:** the super admin can already edit website text, but visitors do not see the changes.
- **Endpoint:** public `GET /site/{page}?locale=` for `home features about pricing security contact`.
  Help, Careers and Terms are already done by tasks 1 and 10.
- **Work:** use `useSiteContent` from task 1, one page at a time. The backend's shape differs from our
  text files, so each page needs a schema and a small mapping. Keep the built-in text while loading
  and on failure, as `PlanCards` does, so visitors never see an empty page.
- **Test:** one mapping test per page.
- **As built:** `useSiteText(page)` gives a section its text by our own keys: the backend's, or the
  built-in one. The mappings are in `modules/website/schema/siteText.schema.ts`. Postman shows the content
  as `{}`, so the fields were read from the public `GET /site/{page}` (no account).
- **Editable in the super admin but not shown:** each page's `title`, `customers.label` (home) and
  `office.speaking` (features): the design has no place for them.
- **Shown but not in the backend:** the closing banner of the home page and the two small notices over its
  picture. Plan names and prices in the pricing comparison table are still built in; the plan cards are not.

### On hold

Not part of the current work. Start only when the owner asks.

#### Choose an avatar

- **Endpoint:** `PUT /me/avatar {avatar:{color,face|null,skin,hair,hair_color}}`, for example
  `#7e68ff`, `🐱`, `#f6d7bf`, `short`, `#1f1a17`. `GET /me` returns it.
- **Files:** `modules/auth/schema/session.schema.ts` (does not read it yet),
  `modules/world/schema/world.schema.ts` (reads only `color`), the world's `OfficeRenderer.ts`, and a
  panel in preferences.
- **Needs from the backend:** the allowed colours, faces and hair styles; the documentation gives only
  the example.
- **Details:** live preview, spinner while saving, and the new avatar visible in the office.
- **Test:** the saved avatar has the right shape and the session shows it.

#### Office furniture and themes

- **Endpoint:** `POST` / `PUT {org}/workspaces` with
  `map{width,height,spawn,obstacles[],theme,furniture[{kind,x,y,w,h,rotated,solid}]}`.
- **Files:** `modules/admin/api/office.api.ts`, the Rooms page, `modules/world`.
- **Decision needed before any code:** is it a simple choice of ready layouts and themes
  (recommended first step) or a full drag-and-drop editor? The list of furniture kinds and themes must
  also come from the backend.
- **Warning:** `PUT` replaces the whole map. Always send back the parts that were not changed.
- **Test:** changing the theme keeps walls, spawn point and furniture.

### Waiting for the backend

- SMS to the company when it is approved or rejected.
- What an approved support access request actually opens.
- Rejecting weak passwords such as `password`.
- Task 6: password in the body instead of the address.
- Task 7: the limits of both retention periods, and whether `GET {org}` sends them in `settings`.
- Task 9: who else mentors and students may write to (for example the admins).
- Task 5: the full list of `events` types in an attendance record (only `joined` and `left` seen).
- Task 12: text for the home page's closing banner ("Open your office before…").
- Notifications: the full list of types, and notifications for platform admins (their bell lists what
  waits for an answer, and remembers what was read in that browser only).
- Privacy page: the footer links to it and there is no text for it.
- For the tasks on hold: allowed avatar values, furniture kinds and themes.

## 4. Handover

**State.** Teams and the super admin platform are merged into `main`. Conversation A is committed on
`feature/help-and-members`, B on `feature/session-details` (branched from A), C on
`feature/account-and-settings` (branched from B) and D on `feature/join-room-and-site-text` (branched
from C). Merge them in that order. The owner pushes. The new screens of A to D were not checked in a
browser.

**Start.** All planned conversations are done. What is left is "On hold" and "Waiting for the backend" in
section 3. Run `git status` and `git fetch` before anything new.

**Added by conversation D, reuse it**

- `officeAddress(path, roomId)` (`modules/world`): a link that opens the office and walks to a room.
- `useSiteText(page)` (`modules/website`): `t`, `list` and `link` for a page with built-in text;
  `isSiteLink` says whether a link from the content is safe.

**Added by conversation C, reuse it**

- Shared molecules: `ActionRow` (what an action does, and its button), `PeopleList` (search and choose
  people), `PreferenceNumber` (number field of the preferences form).
- Shared: `useAuditEntries` with `AuditLogView` (any audit log), `humanize` (`shared/utils/labels.ts`).
- `ChatPage` (`modules/chat`): the Messages page of every role. `useLeaveSession` (`modules/auth`):
  clears the session and goes to sign in.

**Added by conversation B, reuse it**

- Shared molecules: `DetailsDialog` (read-only details loaded when it opens), `Detail` and `DetailRow`
  (moved from `platform`), `DriveLink` (opens a recording in Drive). `AttendanceBadge` takes `final`.
- Shared organism `UploadStatus`; helpers `formatDateTimeRange`, `formatDateTime` with a time zone, and
  `isolate` (`shared/utils/bidi.ts`) for English names inside Arabic text.
- `SessionDetailsDialog` (`modules/schedule`); `AttendanceRecordDialog` and `MyRecentSessions`
  (`modules/attendance`).

**Added by conversation A, reuse it**

- `ReasonDialog` (shared molecule): a decision with an optional or required reason, stays open on failure.
- Website: `useSiteContent(page, schema)`, `SiteContentPage`, `SiteLink` (safe links), `ContactBlock`,
  `FaqList`, `useApiLocale`; schemas in `modules/website/schema/site.schema.ts`.
- The footer's **Privacy** link still has no page and the backend has no text for it (owner to decide).

**Project.** The owner works on the front end only (`apps/web`). The backend is a separate Laravel API
on Railway; its code is not here. Real requests go through the Vite proxy.

**Backend documentation** is in `docs/backend/`. The Postman collection is the most complete; check it
before saying the backend lacks something.

**What the owner said about working here**

- About the super admin account: "This is a testing. Don't do requests using the super admin. I will
  do them myself, but it's fine to use them for now by me." The previous session therefore sent no
  requests with that account and tested with mocks.
- "from now on take it as rule always dont repeat your self reuse and follow the same pattern".
- The owner pushes. So far commits were made when the owner asked for them (A and B both were).

**Good to know**

- Test accounts are in `docs/backend/test-accounts.local.txt`, ignored by git. Never commit or print
  them. `docs/backend/` is untracked; stage only the files of the task.
- The owner's dev server uses port 5173. Leave it running. A second one needs another port and
  `--bypass-lock`.
- Checks, from `apps/web`: `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test`.
- Run the tests from a folder path with a capital drive letter (`C:\...`, PowerShell). From `c:\...` or
  Git Bash every test file fails with "Vitest failed to find the current suite".
- Python is not installed; use Node for scripts.
- In Arabic text, names and dates in English need isolation marks: use `isolate`.
