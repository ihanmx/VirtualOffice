# Attendance — API contract (frontend ⇄ Laravel)

What the web app expects for attendance events and results (SRS §5, §6, §13.1). Until the API
runs, the browser mock serves the same contract (`apps/web/src/mocks/handlers/attendance.handlers.ts`,
rules in `apps/web/src/mocks/server/attendance/engine.ts`). Session, CSRF, the `X-Organization-Id`
header and error handling are as in [auth-contract.md](auth-contract.md).

## 1. Principles (SRS)

- **The server stamps every event.** Bodies never carry a time; the client clock is never the
  source of truth (Appendix B).
- Store UTC; evaluate schedules and display in the organization's time zone (§5.3).
- Raw lateness = max(0, first verified join − scheduled start);
  counted lateness = max(0, raw − grace) (§5.3).
- Reconnects never double-count; several tabs or devices count once (§5.4). The app already sends
  from **one tab per browser** (Web Locks); the server must still merge overlapping time.
- A schedule alone never creates a present event; **Absent is final only after the session and the
  verification window end** (§5.3, §13.1).

## 2. Events (sent while the member is in the virtual office)

| Endpoint | When the app calls it | Response |
| --- | --- | --- |
| `POST /attendance/join` | Entering the office; again after a `409`, or every 5 min while `tracking` is false | `200 { "data": { "tracking": true, "heartbeat_seconds": 30 } }` |
| `POST /attendance/heartbeat` | Every `heartbeat_seconds` while in the office; immediately when the browser comes back online | `204`; `409 { "code": "not_joined" }` when there is no join today → the app joins again |
| `POST /attendance/leave` | Leaving the office page, closing the tab (sent with `keepalive`) | `204` |

- `tracking: false` = no scheduled session to count now (no schedule, or outside the session).
- No signal for longer than the timeout (the mock uses 90 s = 3 heartbeats; hidden tabs are
  throttled by browsers to about one beat a minute) = **disconnected**; the next signal =
  **reconnected**. The client does not send disconnect/reconnect events — the server derives them.
- Missing `leave` (crash, lost network) is covered by the timeout.

## 3. `GET /attendance`

Query: `date=YYYY-MM-DD` (organization's local date, default today), optional `role=mentor|student`,
`team=<team key>`. Visibility (§6.2): admins see everyone, mentors only students, students `403`
(their own records come with the My attendance endpoints later).

```json
{
  "data": [
    {
      "id": "live-u-student-2026-12-19",
      "member": { "id": "u-student", "name": "Nour Khalil", "role": "student", "team": "frontend" },
      "session": {
        "title": "Frontend cohort",
        "start": "2026-12-19T15:00:00.000Z",
        "end": "2026-12-19T19:00:00.000Z"
      },
      "first_join": "2026-12-19T15:15:12.000Z",
      "counted_lateness_min": 5,
      "connected_min": 180,
      "scheduled_min": 240,
      "disconnects": 1,
      "status": "late",
      "final": false,
      "correction": null
    }
  ]
}
```

- One item = one member in one scheduled session.
- `status` ∈ `onTime`, `late`, `absent`, `partial`, `excused`, `pending` (Pending review).
- `final: false` while the session + verification window is running; the app shows `absent` +
  `final: false` as **"Not joined yet"**.
- `correction`: `{ "reason", "by" (name), "at" }` after an admin correction, else `null`.

## 4. `PATCH /attendance/{id}` — manual adjustment (admins only)

```json
{ "status": "excused", "reason": "Approved doctor visit" }
```

`200` with the updated item; `422` when the reason is missing / under 5 characters or the status is
unknown; `403` for non-admins. Every adjustment must be written to the audit log (§5.2, §12).

## 5. Rules the mock implements (for comparison with the backend)

| Policy | Mock value |
| --- | --- |
| Grace period | 10 min |
| Heartbeat | 30 s |
| Disconnect timeout | 90 s |
| Verification window after the session | 15 min |
| Partial when connected time is below | 80 % of scheduled |

## 6. Questions for the backend team

1. Is "in the virtual office" the right moment for `join`, or also the dashboard?
2. Heartbeat interval and disconnect timeout values.
3. Partial attendance rule (share of scheduled time?).
4. Do the event endpoints and the `409 not_joined` answer suit the implementation?
