# Realtime & notifications — contract (frontend ⇄ Laravel)

One WebSocket connection per signed-in browser tab to **Laravel Reverb** (Pusher protocol), through
`laravel-echo` + `pusher-js`. Until the backend runs, MSW mocks Reverb, `/broadcasting/auth` and the
notification endpoints (`apps/web/src/mocks/handlers/realtime.handlers.ts`,
`notifications.handlers.ts`). Session, CSRF and `X-Organization-Id` are as in
[auth-contract.md](auth-contract.md).

## 1. Connection

| Setting | Env (`apps/web`) | Default |
| --- | --- | --- |
| App key | `VITE_REVERB_APP_KEY` | `cirvo-local` |
| Host / port | `VITE_REVERB_HOST` / `VITE_REVERB_PORT` | `localhost` / `8080` |
| TLS | `VITE_REVERB_SCHEME` (`http` / `https`) | `http` |
| Channel authorization | `VITE_BROADCAST_AUTH_URL` | `<API origin>/broadcasting/auth` |

- Opened after sign-in, closed on sign-out. Only WebSocket transports (`ws`, `wss`).
- **Private channels** are authorized with `POST /broadcasting/auth`
  `{ "socket_id": "…", "channel_name": "private-…" }` → `{ "auth": "<key>:<signature>" }`, sent like
  every API request (session cookie + `X-XSRF-TOKEN`, or `Authorization: Bearer`). `403` when not
  allowed (`routes/channels.php`).
- While disconnected the app falls back to polling; after every (re)subscription it reloads the data,
  because events sent in between are not replayed.

## 2. Channels and events

| Channel (`routes/channels.php`) | Who may join | Event (`broadcastAs`) | Payload | App reaction |
| --- | --- | --- | --- | --- |
| `private-organization.{organizationId}.attendance` | Members of the organization | `attendance.updated` | `{ "date": "YYYY-MM-DD" }` | Reloads attendance lists |
| `private-organization.{organizationId}.recordings` | Members of the organization | `recording.updated` | `{}` | Reloads recordings + Drive state (docs/api/recordings-contract.md) |
| `private-App.Models.User.{userId}` | That user | Laravel broadcast notification (`BroadcastNotificationCreated`) | Notification data + `id` + `type` | Adds it to the bell; desktop alert if the tab is hidden and the user opted in |

- Events use **`broadcastAs()`** names (the app listens to `.attendance.updated`, not a PHP class).
- When to send `attendance.updated`: after a join, a leave, a correction — any change of a row's
  status, first join or lateness. (Heartbeats alone need not broadcast.)

## 3. Notifications

### `GET /notifications`

Newest first (the app shows them all; 30 is enough).

```json
{
  "data": [
    {
      "id": "9b2f…",
      "type": "App\\Notifications\\MemberLate",
      "data": { "kind": "attendance.member_late", "member": "Nour Khalil", "minutes": 5 },
      "read_at": null,
      "created_at": "2026-12-19T15:15:12.000000Z"
    }
  ]
}
```

- **`data.kind` is the stable type the app reads**; `type` (PHP class) is ignored, so classes can be
  renamed freely. Unknown kinds show as "New notification".
- `POST /notifications/{id}/read` → `204`; `POST /notifications/read-all` → `204`.

### Kinds the app knows (text in `src/locales/*.json`, `notifications.kinds`)

| `kind` | To | Data |
| --- | --- | --- |
| `attendance.late` | The member, on a late first join (SRS §6.3 lateness alerts) | `session`, `minutes` |
| `attendance.member_late` | Organization admins | `member`, `minutes` |
| `attendance.corrected` | The member whose row an admin changed | `status`, `reason`, `by` |
| `attendance.review_requested` | Admins, when a mentor/student asks for a review | `member`, `session` |
| `recording.upload_failed` | Admins (SRS §8.4) | `recording` |
| `schedule.changed` | Members of the schedule | `session`, `day` |

## 4. Questions for the backend team

1. Reverb host/port in each environment; is `/broadcasting/auth` at the API origin?
2. OK to put `kind` in every notification's data (via `toArray` / `toBroadcast`)?
3. Which of the kinds above are in scope for the first release, and who receives each?
