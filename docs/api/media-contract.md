# Media contract — calls, meetings, screen share (LiveKit)

SRS FR-VO-04 (proximity audio), FR-VO-05 (meeting rooms), FR-VO-07 (screen share).

## 1. Model

- One LiveKit room per organization: `office-<organizationId>`.
- The LiveKit identity is the user's id, the same `userId` the world server uses.
- The client connects with `autoSubscribe: false`. It subscribes only to its **audience**, computed from the world state (`apps/web/src/modules/world/utils/proximity.ts`):
  - in a meeting room (any area other than the lobby or open space): everyone in the same room;
  - in open space: everyone within 3 tiles.
- Leaving the audience means unsubscribing, so you stop hearing that person and the bandwidth is freed.

## 2. `POST /media/token` (Laravel)

Auth: the session plus `X-Organization-Id`. The caller must be a member of the organization; otherwise **403**.

```json
{ "data": { "token": "<LiveKit JWT>", "url": "wss://livekit.example.com" } }
```

`url` is optional; the app falls back to `VITE_LIVEKIT_URL`.

The token is signed with the LiveKit API key and secret (`livekit/server-sdk-php` `AccessToken`, or any HS256 JWT library):

| claim   | value                                                                                                    |
| ------- | -------------------------------------------------------------------------------------------------------- |
| `iss`   | LiveKit API key                                                                                          |
| `sub`   | user id (the identity)                                                                                   |
| `name`  | display name                                                                                             |
| `exp`   | about 6 h                                                                                                |
| `video` | `{ room: "office-<orgId>", roomJoin: true, canPublish: true, canSubscribe: true, canPublishData: true }` |

Guests can get `canPublish: false` if an organization policy requires it.

## 3. Development

- `docker compose up livekit` runs `livekit-server --dev` (key `devkey`, secret `secret`) on 7880 (WebSocket), 7881 (TCP) and 7882/udp.
- The MSW mock (`apps/web/src/mocks/handlers/media.handlers.ts`) signs tokens with these dev keys.
- With no LiveKit running, the office shows "Calls unavailable" and the call buttons are disabled. The tiles still list who is near you.

## 4. Production notes

- Use a real key pair, shared only with Laravel.
- Use TLS (`wss://`) and a TURN server for restrictive networks.
- Recording (service 7) uses LiveKit Egress on the same room.
