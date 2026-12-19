# Recordings + Google Drive contract

This contract covers SRS §8: recording lifecycle, Drive connection, upload statuses and failure handling, with the acceptance cases of §13.3.

All endpoints need the session and `X-Organization-Id`. Every query is scoped to that organization (§11 tenant isolation).

## 1. Roles

| Action | Who |
| --- | --- |
| See recordings + Drive state | Every member of the organization |
| Start a recording (`POST /recordings`) | `org_admin`, `super_admin`, `mentor` |
| Stop a recording | Its host, or an admin |
| Retry a failed upload | Admins |
| Connect / change folder / disconnect Drive | Admins |

Forbidden → **403** `{ "message": "…" }`.

## 2. Recordings

A recording in API shape:

```json
{
  "id": "rec-…",
  "title": "Studio B",
  "host": "Sara Al-Amri",
  "room": "studio-b",
  "started_at": "2026-12-19T15:00:00Z",
  "duration_min": 48,
  "size_bytes": 641728512,
  "upload": {
    "state": "uploading",
    "progress": 64,
    "attempt": 1,
    "max_attempts": 5,
    "retry_in_sec": null,
    "error": null
  },
  "drive_file_id": null,
  "drive_url": null
}
```

- `upload.state` is one of:
  - `recording`: still being recorded;
  - `queued`: SRS "Pending", finalized and waiting for the upload worker;
  - `uploading`;
  - `retrying`: a temporary failure, with a retry scheduled with backoff (`retry_in_sec`);
  - `uploaded`: `drive_file_id` and `drive_url` are stored;
  - `failed`: the retry limit was reached, or a permanent error occurred.
- `upload.error` is one of:
  - `drive_full`: storage quota exceeded;
  - `drive_revoked`: the OAuth grant was revoked or expired;
  - `waiting_for_drive`: queued, but no Drive is connected;
  - any other code shows as "upload failed".
- `drive_url` is the file's own Drive link. It is never made public: it is shared only with the organization's Drive (§8.4).

### Endpoints

- `GET /recordings` → `{ data: Recording[] }`, newest first.
- `POST /recordings`, body `{ room, room_name }` → **201** `{ data: Recording }` in state `recording`.
  - Laravel starts LiveKit Egress (room composite) for `office-<orgId>`.
  - It then calls the world server: `PUT /offices/{org}/recordings/{id}` with `{ room, by }`, so everyone in that room sees the recording notice (see world-contract).
  - **409** if that room is already being recorded.
- `POST /recordings/{id}/stop` → `{ data: Recording }`.
  - The state goes to `queued` once the media is finalized.
  - Laravel calls `DELETE /offices/{org}/recordings/{id}` on the world server.
- `POST /recordings/{id}/retry` → `{ data: Recording }`.
  - Only a `failed` upload is queued again.
  - Calling it in any other state changes nothing (idempotent).

### Upload worker (Laravel queue job)

- Uses a resumable upload into the configured folder, under the path `Virtual Office Recordings / Organization / Year / Month / Team / Session` (§8.3).
- The file name is built from the recording id, never from personal data.
- Retries temporary errors (network, 5xx, rate limit) with exponential backoff, up to `max_attempts`.
- A retry **resumes the same upload session or file**: it never creates a second file (§13.3).
- On a quota error or a revoked grant, it marks the upload `failed` and sends the `recording.upload_failed` notification to the admins (realtime-contract §3).

## 3. Realtime

- Channel `private-organization.{organizationId}.recordings` (members of the organization), event `recording.updated`, payload `{}`.
- Send the event on every state change. The app then reloads the list and the Drive state.
- While an upload is moving, the app also refreshes every 1.5 s to show its progress.

## 4. Google Drive

The connection state, in API shape:

```json
{ "state": "connected", "account": "ops@masar.academy", "folder": "Cirvo Recordings / Masar / 2026 / 12" }
```

`state` is one of `connected`, `expired`, `error` or `disconnected` (§8.1).

- `GET /drive` → `{ data: Drive }`
- `POST /drive/connect` → `{ data: { redirect_url } }`, the Google OAuth 2.0 consent URL.
  - Scope: `https://www.googleapis.com/auth/drive.file`.
  - Use offline access, so a refresh token is issued. Store it encrypted.
  - The callback brings the admin back to the Recordings page.
- `PUT /drive/folder`, body `{ folder }` → `{ data: Drive }`; **422** if the folder is empty.
  - Later, the Google Picker returns a folder id here instead of a path.
- `DELETE /drive` → **204**. It revokes the grant.
  - New recordings wait as `queued` (`waiting_for_drive`).
  - Uploads in progress fail with `drive_revoked`.

Audit-log entries: Drive connection changes and recording access (§12).

## 5. Testing without the backend

The MSW mock (`apps/web/src/mocks/handlers/recordings.handlers.ts`) simulates the worker with these scenarios:

- **Normal upload:** a recording goes Pending → Uploading (about 12 s) → Uploaded.
- **Temporary failure:** every second recording fails once at 35 %, goes to Retrying (attempt 1 of 5, next in 4 s), then is Uploaded with the same file id.
- **Drive full:** with a folder name containing `full`, the upload goes to Failed ("Drive storage is full") and the admins get an alert.
- **Revoked access:** disconnecting Drive during an upload makes it Failed ("access revoked") with an alert. Reconnect, then Retry.
- **No Drive:** while disconnected, new recordings wait as Pending ("Waiting for Google Drive").

The mock data lives in each browser, so use tabs of the same browser for the list. The recording notice goes through the real world server, so it works across browsers.
