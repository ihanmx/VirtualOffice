# 6. API guide

How to talk to the backend. Read this first, then look up individual endpoints in the
[API reference](07-API-REFERENCE.md).

## Basics

| Item | Value |
|------|-------|
| Base URL | `https://api.example.com/api/v1` (local: `http://localhost:8000/api/v1`) |
| Format | JSON in, JSON out. Send `Accept: application/json` and `Content-Type: application/json`. |
| Contract | [`backend/api/openapi.json`](../backend/api/openapi.json) (OpenAPI 3.1). Import it into Postman / Insomnia / Swagger UI. Locally, an interactive version is at http://localhost:8000/docs/api. |
| Postman | [`backend/postman/virtual-office.postman_collection.json`](../backend/postman/virtual-office.postman_collection.json): every endpoint with its docs (from this guide's reference) and an example response, grouped like the [API reference](07-API-REFERENCE.md); sign-in and CSRF handled for you (see its description). Rebuild after a contract change: `node backend/postman/build.mjs` (`API_HOST=https://... node backend/postman/build.mjs` for a copy pointing at another server). |
| Ids | 26-character strings, e.g. `01m9xsevjn5gfw9r35zcdernxz` |
| Times | ISO 8601 in UTC (`2026-12-15T09:00:00Z`). Dates `YYYY-MM-DD`; clock times `HH:MM`. |
| Phone numbers | International (E.164) format, e.g. `+201000000000` |
| Language | Send `Accept-Language: ar` to get messages (including validation errors) in Arabic; default English. |
| Versioning | Everything is under `/v1`. A breaking change would get a new prefix. |

Most data is returned inside a `data` key:

```json
{ "data": { "id": "01m9...", "name": "Main office" } }
```

Lists that can grow return 50 items per page with `links` and `meta` (use `?page=2`):

```json
{ "data": [ ... ], "links": { "next": "...?page=2" }, "meta": { "current_page": 1, "last_page": 3, "total": 120 } }
```

## Signing in

The API uses **cookie sessions** (Laravel Sanctum, "SPA authentication"), the same way the web app does. There are
no API keys for users. The rules:

1. Requests must come from an allowed web origin (`FRONTEND_URL`): browsers send the `Origin` / `Referer` header
   automatically.
2. Before the first change, get the CSRF cookie: `GET /sanctum/csrf-cookie` (note: not under `/api/v1`). It sets an
   `XSRF-TOKEN` cookie.
3. Send its value back in the `X-XSRF-TOKEN` header on every `POST`, `PUT`, `PATCH` and `DELETE`, and send cookies
   with every request (`credentials: 'include'` in `fetch`).
4. If an answer is `419`, the CSRF token expired: call `/sanctum/csrf-cookie` again and retry once.

### In a browser (JavaScript)

```js
const API = 'https://api.example.com';
const xsrf = () => decodeURIComponent(document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] ?? '');

await fetch(`${API}/sanctum/csrf-cookie`, { credentials: 'include' });
const res = await fetch(`${API}/api/v1/auth/login`, {
  method: 'POST',
  credentials: 'include',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-XSRF-TOKEN': xsrf() },
  body: JSON.stringify({ phone: '+201000000001', password: 'password' }),
});
// 200 = signed in; 202 = an SMS code was sent: POST /api/v1/auth/login/verify { code }
const me = await fetch(`${API}/api/v1/me`, { credentials: 'include', headers: { Accept: 'application/json' } });
```

### From the command line (curl), e.g. for testing

```sh
API=http://localhost:8000; ORIGIN=http://localhost:5173
curl -s -c jar -b jar $API/sanctum/csrf-cookie -o /dev/null
XSRF=$(grep XSRF-TOKEN jar | awk '{print $7}' | sed 's/%3D/=/g')
curl -s -c jar -b jar -H "Origin: $ORIGIN" -H "Referer: $ORIGIN/" -H "Accept: application/json" \
     -H "Content-Type: application/json" -H "X-XSRF-TOKEN: $XSRF" \
     -d '{"phone":"+201000000001","password":"password"}' $API/api/v1/auth/login
curl -s -b jar -H "Origin: $ORIGIN" -H "Referer: $ORIGIN/" -H "Accept: application/json" $API/api/v1/me
```

### Sign-in flows at a glance

```mermaid
sequenceDiagram
  participant B as Browser
  participant A as API
  B->>A: GET /sanctum/csrf-cookie
  B->>A: POST /auth/login {phone, password}
  alt two-step verification on
    A-->>B: 202 (SMS code sent)
    B->>A: POST /auth/login/verify {code}
  end
  A-->>B: 200 user (session cookie set)
  B->>A: GET /me (memberships: organizations and roles)
  B->>A: GET /orgs/{organization}/...
```

| Flow | Endpoints |
|------|-----------|
| Sign in / out | `POST /auth/login` → (`POST /auth/login/verify`) · `POST /auth/logout` |
| Forgot password | `POST /auth/password/code {phone}` → SMS → `POST /auth/password/reset {phone, code, password, password_confirmation}` |
| Accept an invitation | `GET /links/{token}` → `POST /links/{token}/code` → `POST /links/{token}/accept {code, password, password_confirmation}` |
| Enter as a guest | `GET /links/{token}` → `POST /links/{token}/accept {display_name}` → wait until `GET /guest` says admitted |
| Company sign-up | `POST /auth/register` (then a platform admin approves it) |
| Devices | `GET /auth/sessions`, `DELETE /auth/sessions/{id}`, `DELETE /auth/sessions` (all others) |

## Organizations and roles

After sign-in, `GET /me` lists the user's **memberships**: each has the organization id and the role (`admin`,
`mentor` or `student`). Everything that belongs to an organization lives under:

```
/api/v1/orgs/{organization}/...
```

The server checks on every request that the user is an active member of that organization and that the role
allows the action. Data of other organizations is never visible (it answers `404`, as if it did not exist).

| Access label in the reference | Who |
|-------------------------------|-----|
| Public | Anyone, no sign-in |
| Signed-in user | Any signed-in account |
| Organization member | Any active member of that organization |
| Organization admin | Members with role `admin` |
| Organization admin or mentor | "Hosts": admins and mentors |
| Platform admin | Accounts created with `php artisan platform:admin` |
| Guest | A browser that entered through a guest link |

## Errors

Errors always have a `message`; validation errors also list the problem per field:

```json
{
  "message": "The name field is required.",
  "errors": { "name": ["The name field is required."] }
}
```

| Status | Meaning | What to do |
|--------|---------|------------|
| `400` | Request not possible this way (e.g. a link opened outside the web app) | Read `message` |
| `401` | Not signed in (or the guest session ended) | Sign in again |
| `403` | Signed in, but not allowed | Hide the action for this role |
| `404` | Not found, or belongs to another organization / not visible to you | |
| `409` | Conflicts with the current state (e.g. stopping a recording that is not running) | Refresh the data |
| `419` | CSRF token missing or expired | Get `/sanctum/csrf-cookie` and retry once |
| `422` | Validation failed; see `errors`. A plan limit is reported on the field `plan` | Show the messages next to the fields |
| `429` | Too many requests; see the `Retry-After` header (seconds) | Wait and retry |
| `503` | A needed external service is not configured (e.g. Google) | Configure it (see [External services](05-EXTERNAL-SERVICES.md)) |
| `500` | Unexpected error (logged with a request id, returned in the `X-Request-Id` header) | Report the request id |

## Rate limits

| What | Limit |
|------|-------|
| Sign-in (`/auth/login`) | 5 per minute per phone and IP; 20 per 15 min per phone; 30 per minute per IP |
| SMS codes (password reset) | 3 per 15 min per phone; 20 per hour per IP |
| New sign-in code | 3 per 15 min per sign-in; 20 per hour per IP |
| Code checks | 10 per minute per IP |
| Invitation codes | 3 per 15 min per link; 20 per hour per IP |
| Opening links | 30 per minute per IP |
| Company sign-up, contact form | 5 per hour per IP |
| Presence signals | 30 per minute per user |
| World tokens / media tokens | 30 / 60 per minute per user |
| Raise hand | 20 per minute |
| Chat messages | 30 per minute per user (guests: per IP) |
| Review requests | 20 per minute per user |

## Real-time: the office (WebSocket)

1. Get a token: `POST /orgs/{organization}/workspaces/{workspace}/world-token` (guests: `POST /guest/world-token
   {workspace_id}`). The answer has the world `url` and a `token` valid for 120 seconds, usable once.
2. Connect to `<url>?ws=<workspace id>` and send first, within 5 seconds:
   `{"t":"auth","token":"<token>"}`.
3. Messages you **send**:

   | Message | Meaning |
   |---------|---------|
   | `{"t":"move","dir":"up"}` | One step: `up`, `down`, `left`, `right`. The server checks walls, furniture and room access. |
   | `{"t":"status","status":"busy"}` | `available`, `busy`, `away`, `break` (max one change per second; `break` only if the organization allows breaks) |

4. Messages you **receive**:

   | Message | Meaning |
   |---------|---------|
   | `welcome` | You are in: `self` (your id), `map` (size, walls, spawn, theme, furniture), `rooms` (with whether you may enter), `players` |
   | `join` / `leave` | Someone entered / left the office (`player` / `id`) |
   | `state` | Position changes since the last message (`moves`), up to 10 per second |
   | `status` | Someone changed status |
   | `correct` | The server moved you back (e.g. you tried to walk into a wall): use its `x`, `y` |
   | `layout` | An admin changed the map or rooms: redraw |

   A player is `{id, name, role, guest, avatar, x, y, dir, status}`.

5. Close codes: `4401` bad or expired token (get a new one and reconnect), `4403` access revoked or no space,
   `4404` office not available, `4001` you connected again from another tab.

## Real-time: voice and video (LiveKit)

- `POST /orgs/{organization}/workspaces/{workspace}/media-token {room_id}` (guests: `POST /guest/media-token`) returns
  the LiveKit `url` and a `token` (valid 120 s) for one media room: the office's open area (`room_id: null`) or a
  meeting room. Connect with the official LiveKit client SDK.
- Get a new token every time the avatar walks into or out of a room.
- What you may publish (microphone, camera, screen share) is decided by the server from the room's rules, the guest
  link and host controls; LiveKit enforces it.
- Host controls are normal API calls: `.../meeting/mute`, `.../meeting/screen-share`, `.../meeting/hands`; raising
  your own hand: `.../meeting/hand`.

## Callbacks from outside services

| Endpoint | Called by | Notes |
|----------|-----------|-------|
| `GET /api/v1/drive/callback` | Google, through the browser | After the Drive consent screen; redirects back to the web app |
| `GET /api/v1/calendar/callback` | Google, through the browser | After the Calendar consent screen |
| `POST /api/v1/billing/webhooks/paymob` | Paymob | Payment results; signature (HMAC) is checked; safe to repeat |
| `POST /api/internal/livekit/webhook` | LiveKit (same server) | Recording finished; signed. Not reachable from the internet |

`/api/internal/*` (world server, LiveKit, metrics) is blocked from the internet by Caddy and protected by secrets.

## Good practice for client developers

- Treat the OpenAPI file as the truth; never rely on fields that are not in it.
- Always check `403`/`404` gracefully: what a user may see depends on their role.
- Do not cache another organization's data when the user switches organization.
- Use `?page=` for lists; use the date-range parameters (`from`, `to`) for reports and sessions.
