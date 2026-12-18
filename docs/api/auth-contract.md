# Auth & session — API contract (frontend ⇄ Laravel)

What the web app (`apps/web`) expects from the Laravel API for sign-in, the session, roles and the
active organization. Until the API runs, the same contract is served by the browser mock
(`apps/web/src/mocks`). **Anything here can change — tell the frontend which parts differ.**

## 1. How the session is carried

The app supports both Laravel Sanctum modes; one setting switches them (`VITE_AUTH_MODE`):

| | `cookie` (default, recommended) | `token` |
| --- | --- | --- |
| Sanctum feature | SPA authentication (session cookie) | API tokens (personal access tokens) |
| Where the session lives | httpOnly session cookie — JavaScript cannot read it | Token in the browser's localStorage |
| Sent on each request | Browser sends the cookie + `X-XSRF-TOKEN` header | `Authorization: Bearer <token>` |
| Before login | `GET /sanctum/csrf-cookie` | nothing |
| Login response | `204 No Content` (or any 2xx) | `{ "data": { "token": "…" } }` or `{ "token": "…" }` |
| SRS | §12 "secure cookies", "CSRF protections" | — |

### Cookie mode — backend settings needed

- App and API on the **same site** (e.g. `app.cirvo.com` + `api.cirvo.com`; locally
  `localhost:5173` + `localhost:8000`).
- `SANCTUM_STATEFUL_DOMAINS` includes the app host (e.g. `localhost:5173,app.cirvo.com`).
- `SESSION_DOMAIN` covers both (e.g. `.cirvo.com`), `SESSION_SECURE_COOKIE=true` in production.
- `config/cors.php`: paths include `api/*` and `sanctum/csrf-cookie`, **`supports_credentials: true`**,
  `allowed_origins` = the exact app origin (not `*`). Allowed headers must include
  `X-XSRF-TOKEN`, `X-Requested-With`, `Content-Type`, `Accept`, `X-Organization-Id`.
- The CSRF cookie keeps Laravel's default name `XSRF-TOKEN`; the app returns it as `X-XSRF-TOKEN`.

## 2. Endpoints

Base URL: `VITE_API_BASE_URL` (default `http://localhost:8000/api/v1`). Requests send
`Accept: application/json` and `X-Requested-With: XMLHttpRequest`. Bodies are JSON; payloads may be
wrapped in Laravel's `{ "data": … }` (the app unwraps it).

### `GET /sanctum/csrf-cookie` (cookie mode, outside `/api/v1`)

`204`, sets the `XSRF-TOKEN` cookie. URL can be changed with `VITE_CSRF_COOKIE_URL`.

### `POST /auth/login`

```json
{ "phone": "+201001234561", "password": "password123" }
```

Phone is always E.164 (SRS §4.1).

| Result | Status | Body |
| --- | --- | --- |
| Signed in (cookie) | `204` | — |
| Signed in (token) | `200` | `{ "data": { "token": "…" } }` |
| Wrong phone **or** password (same answer for both, SRS §4.1) | `422` | `{ "message": "…", "errors": { "phone": ["…"] } }` |
| Company waiting for approval | `403` | `{ "message": "…", "code": "company_pending" }` |
| Company rejected | `403` | `{ "message": "…", "code": "company_rejected" }` |
| Too many attempts | `429` + `Retry-After: <seconds>` | `{ "message": "…" }` |
| CSRF token missing / expired (cookie) | `419` | `{ "message": "CSRF token mismatch." }` |

### `GET /auth/me`

The signed-in user and **every organization they belong to, with their role in each**.

```json
{
  "data": {
    "id": "u-multi",
    "name": "Omar Haddad",
    "phone": "+201001234564",
    "memberships": [
      {
        "organization": { "id": "org-hq", "name": "Mentorship HQ", "timezone": "Asia/Riyadh" },
        "role": "mentor"
      },
      {
        "organization": { "id": "org-masar", "name": "Masar Bootcamp", "timezone": "Africa/Cairo" },
        "role": "org_admin"
      }
    ]
  }
}
```

- `id` values may be numbers or strings.
- `role` ∈ `super_admin`, `org_admin`, `mentor`, `student`, `guest` (SRS §3).
- `timezone` is an IANA zone (SRS §5.3).
- Not signed in → `401` (`{ "message": "Unauthenticated." }`).

### `POST /auth/logout`

`204`. Ends the session (cookie) or revokes the current token (token).

## 3. Active organization

Every request carries **`X-Organization-Id: <organization id>`** — the organization the user is
working in (chosen in the sidebar switcher; the first membership by default).

- The API must check that the user belongs to that organization and scope all data to it
  (SRS §11, §13.2). Not a member → `403`.
- Switching organization is client-side only (no request). If the backend prefers another method
  (URL prefix `/orgs/{id}/…` or a session value), only `services/api/organizationContext.ts` changes.

## 4. Errors the app relies on

| Status | App behaviour |
| --- | --- |
| `401`, `419` | Session ended → user is sent to sign in, then back to the page they were on |
| `403` | "You do not have permission" (pages handle it) |
| `422` | Field errors from `errors` |
| `429` | Uses `Retry-After` for the message |

## 5. Questions for the backend team

1. Sanctum **SPA cookies** or **API tokens**?
2. Production domains of the app and the API?
3. Is `/auth/me` (with memberships) the right shape, or is there an existing endpoint?
4. Active organization: is the `X-Organization-Id` header OK?
5. Role names: do they match `super_admin`, `org_admin`, `mentor`, `student`, `guest`?

## 6. Testing without the backend (browser mock)

`npm run dev` starts the mock automatically (`VITE_API_MOCKS` unset = on in development).
Sign in with country **Egypt (+20)**; every password is **`password123`**.

| Phone (national part) | Name | Organizations → role | Lands on |
| --- | --- | --- | --- |
| `1001234561` | Sara Al-Amri | Mentorship HQ → Admin | `/admin` |
| `1001234562` | Yusuf Adel | Mentorship HQ → Mentor | `/mentor` |
| `1001234563` | Nour Khalil | Mentorship HQ → Student | `/student` |
| `1001234564` | Omar Haddad | Mentorship HQ → Mentor, Masar Bootcamp → Admin | `/mentor` (switch → `/admin`) |
| `1001234565` | Layla Mansour | company waiting for approval | stays on sign in (warning) |
| `1001234566` | Karim Saeed | company rejected | stays on sign in (error) |

The mock keeps its "server" state in localStorage keys `vo.mock.server.*` (clear site data to
reset). Five wrong passwords for one phone lock it for 60 seconds.
