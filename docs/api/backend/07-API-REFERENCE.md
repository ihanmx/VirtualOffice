# API reference

Every endpoint of the backend API, grouped by area. Generated from the machine-readable contract `backend/api/openapi.json` (OpenAPI 3.1), which you can import into Postman, Insomnia or Swagger UI. Read the [API guide](06-API-GUIDE.md) first: it explains sign-in, the CSRF cookie, errors and limits.

- Base URL: `https://<API_DOMAIN>/api/v1` (local: `http://localhost:8000/api/v1`)
- `{organization}`, `{workspace}`, `{room}`, ... in a path are ids (26-character strings).
- **Access** says who may call it. Anyone else gets `401` (not signed in) or `403` / `404` (not allowed).
- 134 endpoints in total.

## Contents

1. [Authentication and account](#authentication-and-account)
2. [Invitations and links](#invitations-and-links)
3. [Organization, members and teams](#organization-members-and-teams)
4. [Offices (workspaces) and rooms](#offices-workspaces-and-rooms)
5. [Live office: world, voice/video, meetings, presence](#live-office-world-voicevideo-meetings-presence)
6. [Guests and access links](#guests-and-access-links)
7. [Schedules and sessions](#schedules-and-sessions)
8. [Attendance and reports](#attendance-and-reports)
9. [Messages and notifications](#messages-and-notifications)
10. [Recordings and Google integrations](#recordings-and-google-integrations)
11. [Plans and billing](#plans-and-billing)
12. [Public website](#public-website)
13. [Platform administration](#platform-administration)
14. [Data models](#data-models)
15. [Value lists](#value-lists)

## Authentication and account

| Method | Path | Access | What it does |
|---|---|---|---|
| `POST` | `/auth/login` | Public | Sign in with phone number and password |
| `POST` | `/auth/login/verify` | Public | Second sign-in step: the 6-digit SMS code |
| `POST` | `/auth/login/code` | Public | Send a new SMS code for the sign-in in progress |
| `POST` | `/auth/logout` | Signed-in user | Sign out of this browser |
| `POST` | `/auth/password/code` | Public | Send a password-reset code by SMS |
| `POST` | `/auth/password/reset` | Public | Set a new password with the SMS code |
| `POST` | `/auth/register` | Public | Register a company: creates a pending organization and its first admin |
| `GET` | `/auth/sessions` | Signed-in user | The signed-in user's devices (active sessions) |
| `DELETE` | `/auth/sessions` | Signed-in user | Sign out of every other device |
| `DELETE` | `/auth/sessions/{session}` | Signed-in user | Sign out one device |
| `GET` | `/me` | Signed-in user | The signed-in user: profile, platform-admin flag, avatar and organization memberships |
| `PATCH` | `/me` | Signed-in user | Change own security settings (e.g |
| `PUT` | `/me/avatar` | Signed-in user | Choose own avatar: a palette color and an optional face (null = initials) |

### POST /auth/login

Sign in with phone number and password. Answers `200` with the user when signed in, or `202` when two-step verification is on and an SMS code was sent (continue with `POST /auth/login/verify`).

**Access:** Public

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `phone` | string | yes | International format, e.g. `+201000000000` |
| `country` | string | no | max 2 chars |
| `password` | string | yes | max 255 chars |

**Response:** **200** `{ data: object }` · errors: 403, 422, 429

### POST /auth/login/verify

Second sign-in step: the 6-digit SMS code.

**Access:** Public

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `code` | string | yes | The 6-digit SMS code |

**Response:** **200** `{ data: object }` · errors: 422, 429

### POST /auth/login/code

Send a new SMS code for the sign-in in progress.

**Access:** Public

**Response:** **202** `{ message }` · errors: 429

### POST /auth/logout

Sign out of this browser.

**Access:** Signed-in user

**Response:** **204** No content · errors: 401

### POST /auth/password/code

Send a password-reset code by SMS. Always answers `202`, even for unknown numbers (no account discovery).

**Access:** Public

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `phone` | string | yes | Phone number, international format (e.g. `+201000000000`) |
| `country` | string | no | Two-letter country code, when the number is written locally |

**Response:** **202** `{ message }` · errors: 429

### POST /auth/password/reset

Set a new password with the SMS code. Signs the account out of every other device.

**Access:** Public

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `code` | string | yes | The 6-digit SMS code |
| `password` | string | yes |  |
| `password_confirmation` | string | yes | Same as `password` |
| `phone` | string | yes | The same phone the code was sent to |
| `country` | string | no | Two-letter country code, when the number is written locally |

**Response:** **200** `{ message }` · errors: 422, 429

### POST /auth/register

Register a company: creates a pending organization and its first admin. A platform admin must approve it before it can be used.

**Access:** Public

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `company_name` | string | yes | max 120 chars |
| `name` | string | yes | max 120 chars |
| `phone` | string | yes | International format, e.g. `+201000000000` |
| `country` | string | no | max 2 chars |
| `password` | string | yes |  |
| `student_count` | string | yes | one of: `1-20`, `21-50`, `51-200`, `201+` |
| `timezone` | string | no | IANA name, e.g. `Africa/Cairo`; empty = organization timezone |
| `terms` | any | no | one of: `yes`, `on`, `1`, `1`, `true`, `true` |
| `password_confirmation` | string | yes | Same as `password` |

**Response:** **201** `{ message }` · errors: 422, 429

### GET /auth/sessions

The signed-in user's devices (active sessions).

**Access:** Signed-in user

**Response:** **200** `{ data: object[] }` · errors: 401

### DELETE /auth/sessions

Sign out of every other device.

**Access:** Signed-in user

**Response:** **200** `{ data: object }` · errors: 401

### DELETE /auth/sessions/{session}

Sign out one device.

**Access:** Signed-in user

**Response:** **204** No content · errors: 401, 404

### GET /me

The signed-in user: profile, platform-admin flag, avatar and organization memberships.

**Access:** Signed-in user

**Response:** **200** `{ data: object }` · errors: 401

### PATCH /me

Change own security settings (e.g. turn two-step verification on/off). The current password confirms the change.

**Access:** Signed-in user

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `two_factor_enabled` | boolean | yes |  |
| `password` | string | yes | max 255 chars |

**Response:** **200** `{ data: object }` · errors: 401, 422

### PUT /me/avatar

Choose own avatar: a palette color and an optional face (null = initials).

**Access:** Signed-in user

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `avatar` | object | yes |  |

**Response:** **200** `{ data: object }` · errors: 401, 422

## Invitations and links

| Method | Path | Access | What it does |
|---|---|---|---|
| `GET` | `/links/{token}` | Public | Look up a link (guest, invitation, private or sign-in link) before using it: type, organization and state |
| `POST` | `/links/{token}/code` | Public | Invitations only: SMS a code to the invited phone so a person without a password can accept |
| `POST` | `/links/{token}/accept` | Public | Use a link |

### GET /links/{token}

Look up a link (guest, invitation, private or sign-in link) before using it: type, organization and state.

**Access:** Public

**Response:** **200** `{ data: object }` · errors: 429

### POST /links/{token}/code

Invitations only: SMS a code to the invited phone so a person without a password can accept.

**Access:** Public

**Response:** **202** `{ message }` · errors: 429

### POST /links/{token}/accept

Use a link. Guest link: enter as a guest (`display_name`). Invitation: join the organization (signed in, or with `code` + new `password`). Sign-in link: signs the member in. Must be called from the web app (browser session).

**Access:** Public

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `display_name` | string | no | Guest links: the name shown to others |
| `code` | string | no | Invitations without a session: the 6-digit SMS code |
| `password` | string | no | Invitations without a session: the new password |
| `password_confirmation` | string | no | Same as `password` |

**Response:** **200** `MembershipResource` · errors: 429

## Organization, members and teams

| Method | Path | Access | What it does |
|---|---|---|---|
| `GET` | `/orgs/{organization}` | Organization member (any role) | The organization: name, timezone, status and settings |
| `PATCH` | `/orgs/{organization}` | Organization admin | Change the organization's name, timezone or settings (attendance minimum, breaks, idle tracking, recording retention, ...) |
| `GET` | `/orgs/{organization}/members` | Organization admin | List members, filtered by role, status, team or a search text |
| `POST` | `/orgs/{organization}/members` | Organization admin | Add a member by phone number with a role (admin, mentor, student) |
| `GET` | `/orgs/{organization}/members/{membership}` | Organization admin, or the member themself | One membership with its user details |
| `PUT` | `/orgs/{organization}/members/{membership}` | Organization admin | Change a member's role or status (`active`, `suspended`, `deactivated`) |
| `POST` | `/orgs/{organization}/members/{membership}/revoke-sessions` | Organization admin | Sign a member out of this organization on every device |
| `GET` | `/orgs/{organization}/mentorship` | Organization member (any role) | The mentor / student links of the caller: a student's mentors, or a mentor's students |
| `GET` | `/orgs/{organization}/teams` | Organization admin | List teams |
| `POST` | `/orgs/{organization}/teams` | Organization admin | Create a team |
| `GET` | `/orgs/{organization}/teams/{team}` | Organization admin | One team with its members |
| `PUT` | `/orgs/{organization}/teams/{team}` | Organization admin | Rename a team or replace its members |
| `DELETE` | `/orgs/{organization}/teams/{team}` | Organization admin | Delete a team |

### GET /orgs/{organization}

The organization: name, timezone, status and settings.

**Access:** Organization member (any role)

**Response:** **200** `{ data: OrganizationResource }` · errors: 401, 403, 404

### PATCH /orgs/{organization}

Change the organization's name, timezone or settings (attendance minimum, breaks, idle tracking, recording retention, ...).

**Access:** Organization admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | string | no | max 120 chars |
| `timezone` | string | no | IANA name, e.g. `Africa/Cairo`; empty = organization timezone |
| `settings` | object | no |  |

**Response:** **200** `{ data: OrganizationResource }` · errors: 401, 403, 404, 422

### GET /orgs/{organization}/members

List members, filtered by role, status, team or a search text.

**Access:** Organization admin

**Query parameters**

| Name | Type | Required | Notes |
|---|---|---|---|
| `role` | OrgRole | no | one of: `admin`, `mentor`, `student`; Roles inside one organization (). Platform super admin is a user flag; guests are not members. |
| `status` | MembershipStatus | no | one of: `invited`, `active`, `suspended`, `deactivated`; \| \| \|---\| \| `invited` <br/>  \| \| `active` <br/>  \| \| `suspended` <br/>  \| \| `deactivated` <br/> Removed from the organization; kept so historical attendance stays attributable. \| |
| `search` | string | no | max 100 chars |
| `team_id` | string | no | max 26 chars |

**Response:** **200** `{ data: MembershipResource[] }` (paginated: `links`, `meta`) · errors: 401, 403, 404, 422

### POST /orgs/{organization}/members

Add a member by phone number with a role (admin, mentor, student). The person receives an SMS invitation. Counts against the plan's seats.

**Access:** Organization admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | string | yes | max 120 chars |
| `phone` | string | yes | International format, e.g. `+201000000000` |
| `country` | string | no | max 2 chars |
| `role` | OrgRole | yes | one of: `admin`, `mentor`, `student`; Roles inside one organization (). Platform super admin is a user flag; guests are not members. |

**Response:** **200** `{ data: MembershipResource }` · errors: 401, 403, 404, 422

### GET /orgs/{organization}/members/{membership}

One membership with its user details.

**Access:** Organization admin, or the member themself

**Response:** **200** `{ data: MembershipResource }` · errors: 401, 403, 404

### PUT /orgs/{organization}/members/{membership}

Change a member's role or status (`active`, `suspended`, `deactivated`). A reason is recorded in the audit log.

**Access:** Organization admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `role` | OrgRole | no | one of: `admin`, `mentor`, `student`; Roles inside one organization (). Platform super admin is a user flag; guests are not members. |
| `status` | string | no | one of: `active`, `suspended`, `deactivated`; \| \| \|---\| \| `active` <br/>  \| \| `suspended` <br/>  \| \| `deactivated` <br/> Removed from the organization; kept so historical attendance stays attributable. \| |
| `reason` | string \| null | no | max 500 chars |

**Response:** **200** `{ data: MembershipResource }` · errors: 401, 403, 404, 422

### POST /orgs/{organization}/members/{membership}/revoke-sessions

Sign a member out of this organization on every device.

**Access:** Organization admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `reason` | string \| null | no | max 500 chars |

**Response:** **200** `{ data: MembershipResource }` · errors: 401, 403, 404, 422

### GET /orgs/{organization}/mentorship

The mentor / student links of the caller: a student's mentors, or a mentor's students.

**Access:** Organization member (any role)

**Response:** **200** `{ data: object }` · errors: 401, 404

### GET /orgs/{organization}/teams

List teams.

**Access:** Organization admin

**Response:** **200** `{ data: TeamResource[] }` (paginated: `links`, `meta`) · errors: 401, 403, 404

### POST /orgs/{organization}/teams

Create a team.

**Access:** Organization admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | string | yes | Team name (unique in the organization, max 120) |
| `member_ids` | string[] | no | Membership ids to put in the team |

**Response:** **201** `{ data: TeamResource }` · errors: 401, 403, 404

### GET /orgs/{organization}/teams/{team}

One team with its members.

**Access:** Organization admin

**Response:** **200** `{ data: TeamResource }` · errors: 401, 403, 404

### PUT /orgs/{organization}/teams/{team}

Rename a team or replace its members.

**Access:** Organization admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | string | no | Team name |
| `member_ids` | string[] | no | Replaces the team's members |

**Response:** **200** `{ data: TeamResource }` · errors: 401, 403, 404

### DELETE /orgs/{organization}/teams/{team}

Delete a team.

**Access:** Organization admin

**Response:** **204** No content · errors: 401, 403, 404

## Offices (workspaces) and rooms

| Method | Path | Access | What it does |
|---|---|---|---|
| `GET` | `/orgs/{organization}/workspaces` | Organization member (any role) | List the organization's offices (workspaces) |
| `POST` | `/orgs/{organization}/workspaces` | Organization admin | Create an office with its map (size, walls, spawn point, theme, furniture) |
| `GET` | `/orgs/{organization}/workspaces/{workspace}` | Organization member (any role) | One office with its map and rooms (admins also get each room's member list) |
| `PUT` | `/orgs/{organization}/workspaces/{workspace}` | Organization admin | Rename an office or replace its map |
| `DELETE` | `/orgs/{organization}/workspaces/{workspace}` | Organization admin | Delete an office |
| `POST` | `/orgs/{organization}/workspaces/{workspace}/rooms` | Organization admin | Create a room inside an office |
| `PUT` | `/orgs/{organization}/workspaces/{workspace}/rooms/{room}` | Organization admin | Change a room (same fields as create, all optional) |
| `DELETE` | `/orgs/{organization}/workspaces/{workspace}/rooms/{room}` | Organization admin | Delete a room |

### GET /orgs/{organization}/workspaces

List the organization's offices (workspaces).

**Access:** Organization member (any role)

**Response:** **200** `{ data: WorkspaceResource[] }` (paginated: `links`, `meta`) · errors: 401, 404

### POST /orgs/{organization}/workspaces

Create an office with its map (size, walls, spawn point, theme, furniture). Counts against the plan.

**Access:** Organization admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | string | yes | max 120 chars |
| `map` | object | yes |  |

**Response:** **201** `{ data: WorkspaceResource }` · errors: 401, 403, 404, 422

### GET /orgs/{organization}/workspaces/{workspace}

One office with its map and rooms (admins also get each room's member list).

**Access:** Organization member (any role)

**Response:** **200** `{ data: WorkspaceResource }` · errors: 401, 404

### PUT /orgs/{organization}/workspaces/{workspace}

Rename an office or replace its map.

**Access:** Organization admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | string | no | max 120 chars |
| `map` | object | yes |  |

**Response:** **200** `{ data: WorkspaceResource }` · errors: 401, 403, 404, 422

### DELETE /orgs/{organization}/workspaces/{workspace}

Delete an office.

**Access:** Organization admin

**Response:** **204** No content · errors: 401, 403, 404

### POST /orgs/{organization}/workspaces/{workspace}/rooms

Create a room inside an office.

**Access:** Organization admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | string | yes | Room name (max 120) |
| `privacy` | string | yes | `public` or `private` (private = only the listed members, plus admins) |
| `bounds` | object | yes | Rectangle on the map in tiles: `{x, y, w, h}` |
| `guests_allowed` | boolean | no | Guests may enter |
| `microphone_allowed` | boolean | no | Use rule |
| `camera_allowed` | boolean | no | Use rule |
| `screen_share_allowed` | boolean | no | Use rule |
| `recording_allowed` | boolean | no | Use rule |
| `member_ids` | string[] | no | Private rooms: who may enter |

**Response:** **201** `{ data: RoomResource }` · errors: 401, 403, 404

### PUT /orgs/{organization}/workspaces/{workspace}/rooms/{room}

Change a room (same fields as create, all optional).

**Access:** Organization admin

**Response:** **200** `{ data: RoomResource }` · errors: 401, 403, 404

### DELETE /orgs/{organization}/workspaces/{workspace}/rooms/{room}

Delete a room.

**Access:** Organization admin

**Response:** **204** No content · errors: 401, 403, 404

## Live office: world, voice/video, meetings, presence

| Method | Path | Access | What it does |
|---|---|---|---|
| `POST` | `/guest/world-token` | Guest (guest session) | Guest version: a world token for the workspace of the guest's link (only once admitted by a host) |
| `POST` | `/orgs/{organization}/workspaces/{workspace}/world-token` | Organization member (any role) | Get a short-lived (120 s, single-use) token and URL to join the office's real-time world server |
| `POST` | `/guest/media-token` | Guest (guest session) | Guest version: a LiveKit token limited to what the guest's link allows |
| `POST` | `/orgs/{organization}/workspaces/{workspace}/media-token` | Organization member (any role) | Get a LiveKit token for voice/video: `room_id` = a meeting room, or null for the open area (proximity voice) |
| `PUT` | `/guest/meeting/hand` | Guest (guest session) | Guest version of raise / lower hand |
| `POST` | `/orgs/{organization}/workspaces/{workspace}/rooms/{room}/meeting/mute` | Organization admin or mentor | Host control: mute one participant (`identity`) or everyone (no identity) |
| `PUT` | `/orgs/{organization}/workspaces/{workspace}/rooms/{room}/meeting/screen-share` | Organization admin or mentor | Host control: allow or stop screen sharing for one participant or everyone |
| `POST` | `/orgs/{organization}/workspaces/{workspace}/rooms/{room}/meeting/hands` | Organization admin or mentor | Host control: lower one raised hand, or all of them |
| `PUT` | `/orgs/{organization}/workspaces/{workspace}/rooms/{room}/meeting/hand` | Organization member (any role) | Raise or lower your own hand in a meeting room you may enter |
| `GET` | `/orgs/{organization}/presence` | Organization admin or mentor | Who is connected right now, where (office, room) and their status |
| `POST` | `/orgs/{organization}/presence` | Organization member (any role) | Report this browser's presence: `join`, `heartbeat`, `leave`, `break_start`, `break_end` |

### POST /guest/world-token

Guest version: a world token for the workspace of the guest's link (only once admitted by a host).

**Access:** Guest (guest session)

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `workspace_id` | string | no | An office (workspace) id |

**Response:** **200** `{ data: object }` · errors: 401, 403, 422, 429

### POST /orgs/{organization}/workspaces/{workspace}/world-token

Get a short-lived (120 s, single-use) token and URL to join the office's real-time world server.

**Access:** Organization member (any role)

**Response:** **200** `{ data: object }` · errors: 401, 404, 429

### POST /guest/media-token

Guest version: a LiveKit token limited to what the guest's link allows.

**Access:** Guest (guest session)

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `workspace_id` | string | yes | An office (workspace) id |

**Response:** **200** `{ data: object }` · errors: 401, 403, 422, 429

### POST /orgs/{organization}/workspaces/{workspace}/media-token

Get a LiveKit token for voice/video: `room_id` = a meeting room, or null for the open area (proximity voice).

**Access:** Organization member (any role)

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `room_id` | string|null | no | Room to join; null = open area |

**Response:** **200** `{ data: object }` · errors: 401, 404, 429

### PUT /guest/meeting/hand

Guest version of raise / lower hand.

**Access:** Guest (guest session)

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `workspace_id` | string | yes | An office (workspace) id |
| `room_id` | string | yes | A room id |
| `raised` | boolean | yes |  |

**Response:** **204** No content · errors: 401, 403, 422, 429

### POST /orgs/{organization}/workspaces/{workspace}/rooms/{room}/meeting/mute

Host control: mute one participant (`identity`) or everyone (no identity).

**Access:** Organization admin or mentor

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `identity` | string \| null | no |  |
| `muted` | boolean | yes |  |

**Response:** **200** `{ data: object }` · errors: 401, 404, 422

### PUT /orgs/{organization}/workspaces/{workspace}/rooms/{room}/meeting/screen-share

Host control: allow or stop screen sharing for one participant or everyone.

**Access:** Organization admin or mentor

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `identity` | string \| null | no |  |
| `allowed` | boolean | yes |  |

**Response:** **200** `{ data: object }` · errors: 401, 404, 422

### POST /orgs/{organization}/workspaces/{workspace}/rooms/{room}/meeting/hands

Host control: lower one raised hand, or all of them.

**Access:** Organization admin or mentor

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `identity` | string \| null | no |  |

**Response:** **204** No content · errors: 401, 404, 422

### PUT /orgs/{organization}/workspaces/{workspace}/rooms/{room}/meeting/hand

Raise or lower your own hand in a meeting room you may enter.

**Access:** Organization member (any role)

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `raised` | boolean | yes |  |

**Response:** **204** No content · errors: 401, 403, 404, 422, 429

### GET /orgs/{organization}/presence

Who is connected right now, where (office, room) and their status. Mentors see only their students.

**Access:** Organization admin or mentor

**Response:** **200** `{ data: object[] }` · errors: 401, 403, 404

### POST /orgs/{organization}/presence

Report this browser's presence: `join`, `heartbeat`, `leave`, `break_start`, `break_end`. Normally sent by the world server; this endpoint is for clients outside the office view.

**Access:** Organization member (any role)

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `connection_id` | string | yes |  |
| `action` | string | yes | one of: `join`, `heartbeat`, `leave`, `break_start`, `break_end` |

**Response:** **200** `{ data: object }` · errors: 401, 404, 422, 429

## Guests and access links

| Method | Path | Access | What it does |
|---|---|---|---|
| `GET` | `/orgs/{organization}/access-links` | Organization admin | List access links (optionally one `type`) |
| `POST` | `/orgs/{organization}/access-links` | Organization admin | Create a link: `private` (members only, opens a room), `guest` (visitors, with permissions, expiry, max uses and optional approval) or `passwordless` sign-in |
| `DELETE` | `/orgs/{organization}/access-links/{accessLink}` | Organization admin | Revoke a link |
| `GET` | `/guest` | Guest (guest session) | The guest's own state: waiting / admitted, organization, room and permissions |
| `POST` | `/guest/leave` | Guest (guest session) | Leave (ends the guest session) |
| `GET` | `/orgs/{organization}/guests` | Organization admin or mentor | Guests waiting to be let in, oldest first |
| `POST` | `/orgs/{organization}/guests/{guest}/admit` | Organization admin or mentor | Let a waiting guest in |
| `POST` | `/orgs/{organization}/guests/{guest}/deny` | Organization admin or mentor | Refuse a waiting guest |
| `GET` | `/guest/rooms/{room}/messages` | Guest (guest session) | Messages of the room chat (when the guest's link allows chat) |
| `POST` | `/guest/rooms/{room}/messages` | Guest (guest session) | Send a message to the room chat |

### GET /orgs/{organization}/access-links

List access links (optionally one `type`).

**Access:** Organization admin

**Query parameters**

| Name | Type | Required | Notes |
|---|---|---|---|
| `type` | AccessLinkType | no | one of: `private`, `guest`, `invite`, `passwordless`; access links. \| \| \|---\| \| `private` <br/> Opens only for signed-in active members of the organization; grants nothing. \| \| `guest` <br/> Lets anyone in as a named guest of the organization until the guest expires. \| \| `invite` <br/> Single-use invitation of one phone number into the organization with a role. \| \| `passwordless` <br/> Short-lived link that signs one existing member in without a password. \| |

**Response:** **200** `{ data: AccessLinkResource[] }` (paginated: `links`, `meta`) · errors: 401, 403, 404, 422

### POST /orgs/{organization}/access-links

Create a link: `private` (members only, opens a room), `guest` (visitors, with permissions, expiry, max uses and optional approval) or `passwordless` sign-in. The link token is shown only once in the answer.

**Access:** Organization admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `type` | AccessLinkType | yes | one of: `private`, `guest`, `invite`, `passwordless`; access links. \| \| \|---\| \| `private` <br/> Opens only for signed-in active members of the organization; grants nothing. \| \| `guest` <br/> Lets anyone in as a named guest of the organization until the guest expires. \| \| `invite` <br/> Single-use invitation of one phone number into the organization with a role. \| \| `passwordless` <br/> Short-lived link that signs one existing member in without a password. \| |
| `label` | string \| null | no | max 120 chars |
| `expires_in_minutes` | integer | no | 1–0 |
| `expires_at` | string \| null (date-time) | no | Or an end date; null = never expires (private links only). |
| `room_id` | string \| null | no | Where the link takes people: private links open the room, guest links let their guests into it. |
| `requires_approval` | boolean | no |  |
| `permissions` | object | no |  |
| `max_uses` | integer \| null | no | 1–100000 |
| `name` | string | no | max 120 chars |
| `phone` | string | no | International format, e.g. `+201000000000` |
| `country` | string | no | max 2 chars |
| `role` | OrgRole | no | one of: `admin`, `mentor`, `student`; Roles inside one organization (). Platform super admin is a user flag; guests are not members. |
| `membership_id` | string | no | A member (membership id) |

**Response:** **201** `{ data: AccessLinkResource }` (paginated: `links`, `meta`) · errors: 401, 403, 404, 422

### DELETE /orgs/{organization}/access-links/{accessLink}

Revoke a link. Guests who came in with it are removed at once.

**Access:** Organization admin

**Response:** **200** `{ data: AccessLinkResource }` · errors: 401, 403, 404

### GET /guest

The guest's own state: waiting / admitted, organization, room and permissions.

**Access:** Guest (guest session)

**Response:** **200** `{ data: object }` · errors: 401

### POST /guest/leave

Leave (ends the guest session).

**Access:** Guest (guest session)

**Response:** **204** No content

### GET /orgs/{organization}/guests

Guests waiting to be let in, oldest first.

**Access:** Organization admin or mentor

**Response:** **200** `{ data: string[] }` · errors: 401, 404

### POST /orgs/{organization}/guests/{guest}/admit

Let a waiting guest in.

**Access:** Organization admin or mentor

**Response:** **200** `{ data: object }` · errors: 401, 404

### POST /orgs/{organization}/guests/{guest}/deny

Refuse a waiting guest.

**Access:** Organization admin or mentor

**Response:** **200** `{ data: object }` · errors: 401, 404

### GET /guest/rooms/{room}/messages

Messages of the room chat (when the guest's link allows chat).

**Access:** Guest (guest session)

**Query parameters**

| Name | Type | Required | Notes |
|---|---|---|---|
| `after` | integer | no |  |
| `before` | integer | no |  |

**Response:** **200** `{ data: string[] }` · errors: 422

### POST /guest/rooms/{room}/messages

Send a message to the room chat.

**Access:** Guest (guest session)

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `body` | string | yes | max 2000 chars |

**Response:** **201** `{ data: object }` · errors: 422, 429

## Schedules and sessions

| Method | Path | Access | What it does |
|---|---|---|---|
| `GET` | `/orgs/{organization}/schedules` | Organization admin | List schedules (filter by member, team or name) |
| `POST` | `/orgs/{organization}/schedules` | Organization admin | Create a schedule for a member or a team: weekly (days + times) or one-off, with timezone, grace minutes, minimum attendance and an optional room |
| `GET` | `/orgs/{organization}/schedules/{schedule}` | Organization admin | One schedule |
| `PUT` | `/orgs/{organization}/schedules/{schedule}` | Organization admin | Change a schedule; future sessions are regenerated |
| `DELETE` | `/orgs/{organization}/schedules/{schedule}` | Organization admin | End a schedule: sessions that have not started are removed, past ones are kept |
| `GET` | `/orgs/{organization}/schedule-exceptions` | Organization admin | List exceptions (leave, absence, holidays) in a date range |
| `POST` | `/orgs/{organization}/schedule-exceptions` | Organization admin | Add an exception: leave or absence for one member, or an organization-wide holiday |
| `DELETE` | `/orgs/{organization}/schedule-exceptions/{scheduleException}` | Organization admin | Remove an exception |
| `GET` | `/orgs/{organization}/scheduled-sessions` | Organization member (any role) | Expected sessions in a date range |
| `GET` | `/orgs/{organization}/scheduled-sessions/{scheduledSession}` | Organization member (any role) | One session with its room and recordings |

### GET /orgs/{organization}/schedules

List schedules (filter by member, team or name).

**Access:** Organization admin

**Query parameters**

| Name | Type | Required | Notes |
|---|---|---|---|
| `membership_id` | string | no | A member (membership id) |
| `team_id` | string | no | A team id |
| `search` | string | no | max 100 chars |

**Response:** **200** `{ data: ScheduleResource[] }` (paginated: `links`, `meta`) · errors: 401, 403, 404, 422

### POST /orgs/{organization}/schedules

Create a schedule for a member or a team: weekly (days + times) or one-off, with timezone, grace minutes, minimum attendance and an optional room. Sessions are generated automatically.

**Access:** Organization admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `kind` | ScheduleKind | yes | one of: `weekly`, `one_off`; recurring weekly schedules and one-off (extra) sessions. |
| `membership_id` | string | no | A member (membership id) |
| `team_id` | string | no | A team id |
| `name` | string | yes | max 120 chars |
| `days` | integer[] | no | Weekdays, 1 = Monday … 7 = Sunday (weekly only) |
| `starts_on` | string (date) | yes | Date `YYYY-MM-DD` |
| `ends_on` | string | no | Date `YYYY-MM-DD`; empty = no end |
| `start_time` | string | yes | Local time `HH:MM` (24 h) |
| `end_time` | string | yes | Local time `HH:MM` (24 h) |
| `timezone` | string \| null | no | IANA name, e.g. `Africa/Cairo`; empty = organization timezone |
| `grace_minutes` | integer | no | 0–240 |
| `min_attendance_minutes` | integer \| null | no | 1–1440 |
| `break_minutes` | integer | no | 0–480 |
| `room_id` | string \| null | no | A room id |

**Response:** **201** `{ data: ScheduleResource }` · errors: 401, 403, 404, 422

### GET /orgs/{organization}/schedules/{schedule}

One schedule.

**Access:** Organization admin

**Response:** **200** `{ data: ScheduleResource }` · errors: 401, 403, 404

### PUT /orgs/{organization}/schedules/{schedule}

Change a schedule; future sessions are regenerated.

**Access:** Organization admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | string | no | max 120 chars |
| `days` | integer[] | no | Weekdays, 1 = Monday … 7 = Sunday (weekly only) |
| `starts_on` | string (date) | no | Date `YYYY-MM-DD` |
| `ends_on` | string \| null (date) | no | Date `YYYY-MM-DD`; empty = no end |
| `start_time` | string | no | Local time `HH:MM` (24 h) |
| `end_time` | string | no | Local time `HH:MM` (24 h) |
| `timezone` | string \| null | no | IANA name, e.g. `Africa/Cairo`; empty = organization timezone |
| `grace_minutes` | integer | no | 0–240 |
| `min_attendance_minutes` | integer \| null | no | 1–1440 |
| `break_minutes` | integer | no | 0–480 |
| `room_id` | string \| null | no | A room id |
| `reason` | string \| null | no | max 500 chars |

**Response:** **200** `{ data: ScheduleResource }` · errors: 401, 403, 404, 422

### DELETE /orgs/{organization}/schedules/{schedule}

End a schedule: sessions that have not started are removed, past ones are kept.

**Access:** Organization admin

**Response:** **204** No content · errors: 401, 403, 404

### GET /orgs/{organization}/schedule-exceptions

List exceptions (leave, absence, holidays) in a date range.

**Access:** Organization admin

**Query parameters**

| Name | Type | Required | Notes |
|---|---|---|---|
| `from` | string (date) | no | Date `YYYY-MM-DD` |
| `to` | string (date) | no | Date `YYYY-MM-DD` |
| `membership_id` | string | no | A member (membership id) |

**Response:** **200** `{ data: ScheduleExceptionResource[] }` (paginated: `links`, `meta`) · errors: 401, 403, 404, 422

### POST /orgs/{organization}/schedule-exceptions

Add an exception: leave or absence for one member, or an organization-wide holiday. Affected sessions become "Excused".

**Access:** Organization admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `kind` | ExceptionKind | yes | one of: `holiday`, `leave`, `absence`; holidays, approved absences and leave, as whole days in the session's local calendar. |
| `membership_id` | string \| null | no | A member (membership id) |
| `starts_on` | string (date) | yes | Date `YYYY-MM-DD` |
| `ends_on` | string (date) | yes | Date `YYYY-MM-DD`; empty = no end |
| `reason` | string \| null | no | max 500 chars |

**Response:** **201** `{ data: ScheduleExceptionResource }` · errors: 401, 403, 404, 422

### DELETE /orgs/{organization}/schedule-exceptions/{scheduleException}

Remove an exception.

**Access:** Organization admin

**Response:** **204** No content · errors: 401, 403, 404

### GET /orgs/{organization}/scheduled-sessions

Expected sessions in a date range. Admins see everyone; others see their own (mentors also their students).

**Access:** Organization member (any role)

**Query parameters**

| Name | Type | Required | Notes |
|---|---|---|---|
| `from` | string (date) | yes | Date `YYYY-MM-DD` |
| `to` | string (date) | yes | Date `YYYY-MM-DD` |
| `membership_id` | string | no | A member (membership id) |
| `team_id` | string | no | A team id |
| `state` | SessionState | no | one of: `scheduled`, `excused`, `cancelled`; Whether a scheduled session is expected. Attendance outcome (on time, late, absent …) is computed separately. |

**Response:** **200** `{ data: ScheduledSessionResource[] }` (paginated: `links`, `meta`) · errors: 401, 404, 422

### GET /orgs/{organization}/scheduled-sessions/{scheduledSession}

One session with its room and recordings.

**Access:** Organization member (any role)

**Response:** **200** `{ data: ScheduledSessionResource }` · errors: 401, 404

## Attendance and reports

| Method | Path | Access | What it does |
|---|---|---|---|
| `GET` | `/orgs/{organization}/attendance` | Organization member (any role) | Per-session attendance detail for a date range (up to 62 days) |
| `GET` | `/orgs/{organization}/attendance/dashboard` | Organization member (any role) | Dashboard numbers for a date range: expected sessions, outcome counts (on time, late, absent, ...), connected time and punctuality |
| `GET` | `/orgs/{organization}/attendance/summary` | Organization member (any role) | Per-member totals; `period` = `day` / `week` / `month` adds a trend series |
| `GET` | `/orgs/{organization}/attendance/export` | Organization admin (mentors: their own students with `mentor_id`) | Download the per-session detail as a CSV file (times in each session's local time) |
| `GET` | `/orgs/{organization}/attendance/{attendanceSession}` | Organization admin, or the member themself | One attendance record: join/leave timeline, status, lateness and correction history |
| `POST` | `/orgs/{organization}/attendance/{attendanceSession}/corrections` | Organization admin | Correct an attendance record by hand (status and optionally lateness) |
| `GET` | `/orgs/{organization}/correction-requests` | Organization member (any role) | Attendance review requests |
| `POST` | `/orgs/{organization}/correction-requests` | Organization member (not admins) | Ask an admin to review one of your attendance records, with a reason |
| `POST` | `/orgs/{organization}/correction-requests/{correctionRequest}/dismiss` | Organization admin | Close a review request without a correction (with a reason) |
| `DELETE` | `/orgs/{organization}/attendance/history` | Organization admin | Delete sessions that ended more than a year ago, with their attendance data (data-retention clean-up) |
| `GET` | `/orgs/{organization}/report-settings` | Organization admin | When report emails are sent (daily time, weekly day) |
| `PUT` | `/orgs/{organization}/report-settings` | Organization admin | Change when report emails are sent |
| `GET` | `/orgs/{organization}/report-recipients` | Organization admin | Who receives the report and alert emails |
| `POST` | `/orgs/{organization}/report-recipients` | Organization admin | Add a recipient |
| `PUT` | `/orgs/{organization}/report-recipients/{reportRecipient}` | Organization admin | Change a recipient (same fields as create, all optional) |
| `DELETE` | `/orgs/{organization}/report-recipients/{reportRecipient}` | Organization admin | Remove a recipient |
| `GET` | `/orgs/{organization}/report-deliveries` | Organization admin | History of sent report emails and their status |
| `GET` | `/orgs/{organization}/audit-logs` | Organization admin | The organization's audit trail (who did what, when), with filters |

### GET /orgs/{organization}/attendance

Per-session attendance detail for a date range (up to 62 days). Admins see everyone; mentors their students; students themselves.

**Access:** Organization member (any role)

**Response:** **200** `{ data: string[] }` · errors: 401, 404

### GET /orgs/{organization}/attendance/dashboard

Dashboard numbers for a date range: expected sessions, outcome counts (on time, late, absent, ...), connected time and punctuality.

**Access:** Organization member (any role)

**Response:** **200** `{ data: object }` · errors: 401, 404

### GET /orgs/{organization}/attendance/summary

Per-member totals; `period` = `day` / `week` / `month` adds a trend series.

**Access:** Organization member (any role)

**Query parameters**

| Name | Type | Required | Notes |
|---|---|---|---|
| `period` | string | no | one of: `day`, `week`, `month` |

**Response:** **200** `{ data: string[] }` · errors: 401, 404, 422

### GET /orgs/{organization}/attendance/export

Download the per-session detail as a CSV file (times in each session's local time).

**Access:** Organization admin (mentors: their own students with `mentor_id`)

**Response:** **200** OK · errors: 401, 404

### GET /orgs/{organization}/attendance/{attendanceSession}

One attendance record: join/leave timeline, status, lateness and correction history.

**Access:** Organization admin, or the member themself

**Response:** **200** `{ data: AttendanceSessionResource }` · errors: 401, 404

### POST /orgs/{organization}/attendance/{attendanceSession}/corrections

Correct an attendance record by hand (status and optionally lateness). A reason is required; the change is audited and never overwritten by recalculation.

**Access:** Organization admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `status` | string | yes | one of: `on_time`, `late`, `absent`, `partial`, `excused`; statuses. Pending review = no verified join yet and the verification window is still open. |
| `counted_late_minutes` | integer \| null | no | 0–1440 |
| `reason` | string | yes | max 500 chars |

**Response:** **200** `{ data: AttendanceSessionResource }` · errors: 401, 403, 404, 422

### GET /orgs/{organization}/correction-requests

Attendance review requests. Admins see all (the review queue); others their own.

**Access:** Organization member (any role)

**Query parameters**

| Name | Type | Required | Notes |
|---|---|---|---|
| `status` | CorrectionRequestStatus | no | one of: `pending`, `applied`, `dismissed` |
| `attendance_session_id` | string | no |  |

**Response:** **200** `{ data: string[] }` · errors: 401, 404, 422

### POST /orgs/{organization}/correction-requests

Ask an admin to review one of your attendance records, with a reason.

**Access:** Organization member (not admins)

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `attendance_session_id` | string | yes |  |
| `reason` | string | yes | max 500 chars |

**Response:** **201** `{ data: object }` · errors: 401, 403, 404, 422, 429

### POST /orgs/{organization}/correction-requests/{correctionRequest}/dismiss

Close a review request without a correction (with a reason). Correcting the record resolves it automatically.

**Access:** Organization admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `reason` | string \| null | no | max 500 chars |

**Response:** **200** `{ data: object }` · errors: 401, 403, 404, 422

### DELETE /orgs/{organization}/attendance/history

Delete sessions that ended more than a year ago, with their attendance data (data-retention clean-up).

**Access:** Organization admin

**Response:** **200** `{ data: object }` · errors: 401, 403, 404

### GET /orgs/{organization}/report-settings

When report emails are sent (daily time, weekly day).

**Access:** Organization admin

**Response:** **200** `{ data: object }` · errors: 401, 403, 404

### PUT /orgs/{organization}/report-settings

Change when report emails are sent.

**Access:** Organization admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `send_time` | string | no |  |
| `weekly_day` | integer | no | 1–7 |

**Response:** **200** `{ data: object }` · errors: 401, 403, 404, 422

### GET /orgs/{organization}/report-recipients

Who receives the report and alert emails.

**Access:** Organization admin

**Response:** **200** `{ data: string[] }` · errors: 401, 403, 404

### POST /orgs/{organization}/report-recipients

Add a recipient.

**Access:** Organization admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `email` | string | yes | Email address |
| `daily_summary` | boolean | no | Receives the daily summary |
| `weekly_summary` | boolean | no | Receives the weekly summary |
| `alerts` | boolean | no | Receives alerts (e.g. recording upload failures) |

**Response:** **201** `{ data: object }` · errors: 401, 403, 404

### PUT /orgs/{organization}/report-recipients/{reportRecipient}

Change a recipient (same fields as create, all optional).

**Access:** Organization admin

**Response:** **200** `{ data: object }` · errors: 401, 403, 404

### DELETE /orgs/{organization}/report-recipients/{reportRecipient}

Remove a recipient.

**Access:** Organization admin

**Response:** **204** No content · errors: 401, 403, 404

### GET /orgs/{organization}/report-deliveries

History of sent report emails and their status.

**Access:** Organization admin

**Query parameters**

| Name | Type | Required | Notes |
|---|---|---|---|
| `kind` | string | no | one of: `daily_summary`, `weekly_summary`, `alert` |
| `status` | string | no | one of: `queued`, `sent`, `failed` |

**Response:** **200** `{ data: string[] }` · errors: 401, 403, 404, 422

### GET /orgs/{organization}/audit-logs

The organization's audit trail (who did what, when), with filters.

**Access:** Organization admin

**Query parameters**

| Name | Type | Required | Notes |
|---|---|---|---|
| `action` | string | no | max 100 chars |
| `target_type` | string | no | max 100 chars |
| `target_id` | string | no | max 36 chars |
| `actor_user_id` | string | no | max 36 chars |
| `from` | string (date) | no | Date `YYYY-MM-DD` |
| `to` | string (date) | no | Date `YYYY-MM-DD` |

**Response:** **200** `{ data: string[] }` · errors: 401, 403, 404, 422

## Messages and notifications

| Method | Path | Access | What it does |
|---|---|---|---|
| `GET` | `/orgs/{organization}/conversations` | Organization member (any role) | The caller's conversations (direct messages and channels) with unread counts |
| `POST` | `/orgs/{organization}/conversations` | Organization member (any role) | Open (or create) the direct conversation with another active member |
| `GET` | `/orgs/{organization}/workspaces/{workspace}/rooms/{room}/conversation` | Organization member (any role) | The chat conversation of an office room the member may enter |
| `GET` | `/orgs/{organization}/conversations/{conversation}/messages` | Organization member (any role) | Messages of a conversation (page with `before` / `after`) |
| `POST` | `/orgs/{organization}/conversations/{conversation}/messages` | Organization member (any role) | Send a message |
| `GET` | `/orgs/{organization}/notifications` | Organization member (any role) | The latest 30 notifications, newest first, and the unread count |
| `POST` | `/orgs/{organization}/notifications/read` | Organization member (any role) | Mark the given notifications read, or all when `ids` is omitted |

### GET /orgs/{organization}/conversations

The caller's conversations (direct messages and channels) with unread counts.

**Access:** Organization member (any role)

**Response:** **200** `{ data: object[] }` · errors: 401, 404

### POST /orgs/{organization}/conversations

Open (or create) the direct conversation with another active member.

**Access:** Organization member (any role)

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `membership_id` | string | yes | A member (membership id) |

**Response:** **200** `{ data: object }` · errors: 401, 404, 422

### GET /orgs/{organization}/workspaces/{workspace}/rooms/{room}/conversation

The chat conversation of an office room the member may enter.

**Access:** Organization member (any role)

**Response:** **200** `{ data: object }` · errors: 401, 403, 404

### GET /orgs/{organization}/conversations/{conversation}/messages

Messages of a conversation (page with `before` / `after`). Marks it read.

**Access:** Organization member (any role)

**Query parameters**

| Name | Type | Required | Notes |
|---|---|---|---|
| `after` | integer | no |  |
| `before` | integer | no |  |

**Response:** **200** `{ data: string[] }` · errors: 401, 404, 422

### POST /orgs/{organization}/conversations/{conversation}/messages

Send a message.

**Access:** Organization member (any role)

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `body` | string | yes | max 2000 chars |

**Response:** **201** `{ data: object }` · errors: 401, 404, 422, 429

### GET /orgs/{organization}/notifications

The latest 30 notifications, newest first, and the unread count.

**Access:** Organization member (any role)

**Response:** **200** `{ data: object[] }` (paginated: `links`, `meta`) · errors: 401, 404

### POST /orgs/{organization}/notifications/read

Mark the given notifications read, or all when `ids` is omitted.

**Access:** Organization member (any role)

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `ids` | integer[] | no |  |

**Response:** **200** `{ data: object }` · errors: 401, 404, 422

## Recordings and Google integrations

| Method | Path | Access | What it does |
|---|---|---|---|
| `POST` | `/orgs/{organization}/workspaces/{workspace}/rooms/{room}/recordings` | Organization admin, or a mentor admitted to the room | Start recording a meeting room (Google Drive must be connected) |
| `GET` | `/orgs/{organization}/recordings` | Organization member (any role) | List recordings (admins: all; others: the ones they started and those of their own sessions) |
| `GET` | `/orgs/{organization}/recordings/{recording}` | Organization member (any role) | One recording with its status, upload status and Drive link |
| `DELETE` | `/orgs/{organization}/recordings/{recording}` | Organization admin | Delete a finished recording here and from Drive |
| `POST` | `/orgs/{organization}/recordings/{recording}/stop` | Organization admin, or the recording's host | Stop a running recording; it is then uploaded to Drive automatically |
| `POST` | `/orgs/{organization}/recordings/{recording}/retry` | Organization admin | Retry a failed Drive upload (never creates duplicates) |
| `GET` | `/drive/callback` | Google (browser redirect) | Google returns here after consent; it redirects the browser back to the web app with `drive=connected` or `drive=error` |
| `GET` | `/orgs/{organization}/drive` | Organization admin | The organization's Google Drive connection: state, account and folder |
| `DELETE` | `/orgs/{organization}/drive` | Organization admin | Disconnect Google Drive (files already uploaded stay in Drive) |
| `POST` | `/orgs/{organization}/drive/connect` | Organization admin | Start connecting Google Drive: answers an `authorization_url`; send the browser there |
| `GET` | `/calendar/callback` | Google (browser redirect) | Google returns here after consent; it redirects the browser back to the web app with `calendar=connected` or `calendar=error` |
| `GET` | `/orgs/{organization}/calendar` | Organization member (any role) | The caller's Google Calendar connection for this organization |
| `DELETE` | `/orgs/{organization}/calendar` | Organization member (any role) | Disconnect: removes the app's calendar from the member's Google account |
| `POST` | `/orgs/{organization}/calendar/connect` | Organization member (any role) | Start connecting Google Calendar: answers an `authorization_url`; send the browser there |

### POST /orgs/{organization}/workspaces/{workspace}/rooms/{room}/recordings

Start recording a meeting room (Google Drive must be connected). `consent: true` confirms participants were told.

**Access:** Organization admin, or a mentor admitted to the room

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `consent` | any | yes | one of: `yes`, `on`, `1`, `1`, `true`, `true` |

**Response:** **201** `{ data: RecordingResource }` · errors: 401, 403, 404, 409, 422

### GET /orgs/{organization}/recordings

List recordings (admins: all; others: the ones they started and those of their own sessions).

**Access:** Organization member (any role)

**Query parameters**

| Name | Type | Required | Notes |
|---|---|---|---|
| `workspace_id` | string | no | An office (workspace) id |
| `room_id` | string | no | A room id |
| `status` | RecordingStatus | no | one of: `recording`, `ready`, `failed`; \| \| \|---\| \| `recording` <br/>  \| \| `ready` <br/> Finalized by the recording service; the file is ready for upload. \| \| `failed` <br/> The recording service produced no file. \| |
| `upload_status` | UploadStatus | no | one of: `pending`, `uploading`, `uploaded`, `retrying`, `failed`; upload statuses. |
| `from` | string (date) | no | Started on or after this local date (organization timezone). |
| `to` | string (date) | no | Started on or before this local date (organization timezone). |

**Response:** **200** `{ data: RecordingResource[] }` (paginated: `links`, `meta`) · errors: 401, 404, 422

### GET /orgs/{organization}/recordings/{recording}

One recording with its status, upload status and Drive link.

**Access:** Organization member (any role)

**Response:** **200** `{ data: RecordingResource }` · errors: 401, 404

### DELETE /orgs/{organization}/recordings/{recording}

Delete a finished recording here and from Drive.

**Access:** Organization admin

**Response:** **204** No content · errors: 401, 403, 404, 409

### POST /orgs/{organization}/recordings/{recording}/stop

Stop a running recording; it is then uploaded to Drive automatically.

**Access:** Organization admin, or the recording's host

**Response:** **200** `{ data: RecordingResource }` · errors: 401, 403, 404, 409, 503

### POST /orgs/{organization}/recordings/{recording}/retry

Retry a failed Drive upload (never creates duplicates).

**Access:** Organization admin

**Response:** **200** `{ data: RecordingResource }` · errors: 401, 403, 404, 409

### GET /drive/callback

Google returns here after consent; it redirects the browser back to the web app with `drive=connected` or `drive=error`.

**Access:** Google (browser redirect)

**Query parameters**

| Name | Type | Required | Notes |
|---|---|---|---|
| `code` | string | no | The 6-digit SMS code |

**Response:**  · errors: 404, 429

### GET /orgs/{organization}/drive

The organization's Google Drive connection: state, account and folder.

**Access:** Organization admin

**Response:** **200** `{ data: object \| object }` · errors: 401, 403, 404

### DELETE /orgs/{organization}/drive

Disconnect Google Drive (files already uploaded stay in Drive).

**Access:** Organization admin

**Response:** **204** No content · errors: 401, 403, 404

### POST /orgs/{organization}/drive/connect

Start connecting Google Drive: answers an `authorization_url`; send the browser there.

**Access:** Organization admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `folder_name` | string | no | max 120 chars |
| `return_path` | string | no | A path on the frontend, never another site.; max 200 chars |

**Response:** **200** `{ data: object }` · errors: 401, 403, 404, 422, 503

### GET /calendar/callback

Google returns here after consent; it redirects the browser back to the web app with `calendar=connected` or `calendar=error`.

**Access:** Google (browser redirect)

**Query parameters**

| Name | Type | Required | Notes |
|---|---|---|---|
| `code` | string | no | The 6-digit SMS code |

**Response:**  · errors: 404, 429

### GET /orgs/{organization}/calendar

The caller's Google Calendar connection for this organization.

**Access:** Organization member (any role)

**Response:** **200** `{ data: object \| object }` · errors: 401, 404

### DELETE /orgs/{organization}/calendar

Disconnect: removes the app's calendar from the member's Google account.

**Access:** Organization member (any role)

**Response:** **204** No content · errors: 401, 404

### POST /orgs/{organization}/calendar/connect

Start connecting Google Calendar: answers an `authorization_url`; send the browser there.

**Access:** Organization member (any role)

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `return_path` | string | no | A path on the frontend, never another site.; max 200 chars |

**Response:** **200** `{ data: object }` · errors: 401, 404, 422, 503

## Plans and billing

| Method | Path | Access | What it does |
|---|---|---|---|
| `GET` | `/plans` | Public | Active plans with prices, limits and features (for the pricing page) |
| `GET` | `/orgs/{organization}/billing` | Organization admin | The organization's plan, subscription state, usage this month and limits |
| `POST` | `/orgs/{organization}/billing/checkout` | Organization admin | Subscribe or change plan, seats or billing period |
| `POST` | `/orgs/{organization}/billing/cancel` | Organization admin | Stop renewing: the plan runs to the end of the paid period, then the free plan applies |
| `POST` | `/orgs/{organization}/billing/resume` | Organization admin | Undo a cancellation before the period ends |
| `GET` | `/orgs/{organization}/billing/invoices` | Organization admin | Invoices, newest first |
| `GET` | `/orgs/{organization}/billing/invoices/{invoice}` | Organization admin | One invoice (e.g |
| `GET` | `/orgs/{organization}/billing/invoices/{invoice}/pdf` | Organization admin | Download an invoice as a PDF |
| `POST` | `/orgs/{organization}/billing/invoices/{invoice}/pay` | Organization admin | Pay an open invoice at the payment provider (answers a `checkout_url`) |
| `POST` | `/billing/webhooks/{provider}` | Payment provider (server to server) | Payment callback from the provider (`paymob`) |
| `GET` | `/billing/fake-checkout/{invoice}` | Test only (disabled in production) | Test checkout page used in development instead of a real provider |
| `POST` | `/billing/fake-checkout/{invoice}` | Test only (disabled in production) | Completes a test checkout |

### GET /plans

Active plans with prices, limits and features (for the pricing page).

**Access:** Public

**Query parameters**

| Name | Type | Required | Notes |
|---|---|---|---|
| `locale` | string | no | one of: `en`, `ar` |

**Response:** **200** `{ data: object[] }` (paginated: `links`, `meta`) · errors: 422

### GET /orgs/{organization}/billing

The organization's plan, subscription state, usage this month and limits.

**Access:** Organization admin

**Response:** **200** `{ data: object }` · errors: 401, 403, 404

### POST /orgs/{organization}/billing/checkout

Subscribe or change plan, seats or billing period. Answers a `checkout_url` of the payment provider; the payer comes back to `return_path`.

**Access:** Organization admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `plan` | string | yes | one of: `academy`, `institution` |
| `interval` | string | yes | one of: `month`, `year` |
| `seats` | integer | yes | 1–100000 |
| `return_path` | string | no | max 200 chars |

**Response:** **200** `{ data: object }` · errors: 401, 403, 404, 422

### POST /orgs/{organization}/billing/cancel

Stop renewing: the plan runs to the end of the paid period, then the free plan applies.

**Access:** Organization admin

**Response:** **200** `{ data: object }` · errors: 401, 404

### POST /orgs/{organization}/billing/resume

Undo a cancellation before the period ends.

**Access:** Organization admin

**Response:** **200** `{ data: object }` · errors: 401, 404

### GET /orgs/{organization}/billing/invoices

Invoices, newest first.

**Access:** Organization admin

**Response:** **200** `{ data: InvoiceResource[] }` (paginated: `links`, `meta`) · errors: 401, 403, 404

### GET /orgs/{organization}/billing/invoices/{invoice}

One invoice (e.g. to check payment after returning from checkout).

**Access:** Organization admin

**Response:** **200** `{ data: InvoiceResource }` · errors: 401, 403, 404

### GET /orgs/{organization}/billing/invoices/{invoice}/pdf

Download an invoice as a PDF.

**Access:** Organization admin

**Response:** **200** OK · errors: 401, 403, 404

### POST /orgs/{organization}/billing/invoices/{invoice}/pay

Pay an open invoice at the payment provider (answers a `checkout_url`).

**Access:** Organization admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `return_path` | string | no | max 200 chars |

**Response:** **200** `{ data: object }` · errors: 401, 403, 404, 422

### POST /billing/webhooks/{provider}

Payment callback from the provider (`paymob`). The signature is verified; repeated calls are safe.

**Access:** Payment provider (server to server)

**Response:** **200** `{ ok }` · errors: 401, 404

### GET /billing/fake-checkout/{invoice}

Test checkout page used in development instead of a real provider.

**Access:** Test only (disabled in production)

**Response:** **200** OK · errors: 404

### POST /billing/fake-checkout/{invoice}

Completes a test checkout.

**Access:** Test only (disabled in production)

**Response:**  · errors: 404

## Public website

| Method | Path | Access | What it does |
|---|---|---|---|
| `GET` | `/site/{page}` | Public | Text of one public website page (`home`, `features`, `about`, `pricing`, `security`, `help`, `contact`, `careers`, `terms`) in English or Arabic |
| `POST` | `/contact` | Public | Website contact form |

### GET /site/{page}

Text of one public website page (`home`, `features`, `about`, `pricing`, `security`, `help`, `contact`, `careers`, `terms`) in English or Arabic.

**Access:** Public

**Query parameters**

| Name | Type | Required | Notes |
|---|---|---|---|
| `locale` | string | no | one of: `en`, `ar` |

**Response:** **200** `{ data: object }` · errors: 404, 422

### POST /contact

Website contact form. Stored for platform admins. Limited to 5 per hour per IP.

**Access:** Public

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | string | yes | max 120 chars |
| `organization` | string | yes | max 160 chars |
| `email` | string (email) | yes | max 191 chars |
| `phone` | string \| null | no | International format, e.g. `+201000000000` |
| `team_size` | string \| null | no | max 20 chars |
| `message` | string | yes | max 5000 chars |
| `locale` | string | no | one of: `en`, `ar` |

**Response:** **201** `{ data: object }` · errors: 422, 429

## Platform administration

| Method | Path | Access | What it does |
|---|---|---|---|
| `GET` | `/platform/organizations` | Platform admin | All organizations (filter by status, e.g |
| `POST` | `/platform/organizations` | Platform admin | Create an organization and its first admin (the admin sets a password with an SMS code) |
| `POST` | `/platform/organizations/{organization}/approve` | Platform admin | Approve a self-registered (pending or rejected) organization |
| `POST` | `/platform/organizations/{organization}/reject` | Platform admin | Reject a pending organization, with a reason |
| `GET` | `/platform/plans` | Platform admin | All plans, including inactive ones |
| `POST` | `/platform/plans` | Platform admin | Create a plan: price per seat, limits (seats, workspaces, rooms, storage, guest minutes), features and wording per language |
| `PATCH` | `/platform/plans/{plan}` | Platform admin | Change a plan (plans are never deleted; set `active: false` instead) |
| `GET` | `/platform/site` | Platform admin | Every website page and language, with when it was last edited |
| `GET` | `/platform/site/{page}/{locale}` | Platform admin | One page in one language, with its default text |
| `PUT` | `/platform/site/{page}/{locale}` | Platform admin | Replace the text of one page in one language |
| `DELETE` | `/platform/site/{page}/{locale}` | Platform admin | Reset one page in one language to its default text |
| `GET` | `/platform/contact-messages` | Platform admin | Messages sent through the website contact form |
| `PATCH` | `/platform/contact-messages/{contactMessage}` | Platform admin | Mark a contact message handled / open |

### GET /platform/organizations

All organizations (filter by status, e.g. `pending`).

**Access:** Platform admin

**Query parameters**

| Name | Type | Required | Notes |
|---|---|---|---|
| `status` | AccountStatus | no | one of: `active`, `suspended`, `pending`, `rejected`; Status of a user account or an organization (pending/rejected: self-registered organizations awaiting or denied platform approval). |

**Response:** **200** `{ data: OrganizationResource[] }` (paginated: `links`, `meta`) · errors: 401, 403, 422

### POST /platform/organizations

Create an organization and its first admin (the admin sets a password with an SMS code).

**Access:** Platform admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | string | yes | max 120 chars |
| `slug` | string | no | max 60 chars |
| `timezone` | string | yes | IANA name, e.g. `Africa/Cairo`; empty = organization timezone |
| `admin` | object | yes |  |

**Response:** **200** `{ data: OrganizationResource }` · errors: 401, 403, 422

### POST /platform/organizations/{organization}/approve

Approve a self-registered (pending or rejected) organization.

**Access:** Platform admin

**Response:** **200** `{ data: OrganizationResource }` · errors: 401, 403, 404, 409

### POST /platform/organizations/{organization}/reject

Reject a pending organization, with a reason.

**Access:** Platform admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `reason` | string | yes | max 500 chars |

**Response:** **200** `{ data: OrganizationResource }` · errors: 401, 403, 404, 409, 422

### GET /platform/plans

All plans, including inactive ones.

**Access:** Platform admin

**Response:** **200** `{ data: string[] }` (paginated: `links`, `meta`) · errors: 401, 403

### POST /platform/plans

Create a plan: price per seat, limits (seats, workspaces, rooms, storage, guest minutes), features and wording per language.

**Access:** Platform admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `key` | string | yes |  |
| `price` | integer | yes | 0–100000000 |
| `seats` | integer \| null | no | 0–10000000 |
| `workspaces` | integer \| null | no | 0–10000000 |
| `rooms` | integer \| null | no | 0–10000000 |
| `storage_gb` | integer \| null | no | 0–10000000 |
| `guest_minutes` | integer \| null | no | 0–10000000 |
| `features` | string[] | no |  |
| `active` | boolean | no |  |
| `sort` | integer | no | 0–1000 |
| `content` | object[] | yes |  |

**Response:** **201** `{ data: object }` · errors: 401, 403, 422

### PATCH /platform/plans/{plan}

Change a plan (plans are never deleted; set `active: false` instead).

**Access:** Platform admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `price` | integer | no | 0–100000000 |
| `seats` | integer \| null | no | 0–10000000 |
| `workspaces` | integer \| null | no | 0–10000000 |
| `rooms` | integer \| null | no | 0–10000000 |
| `storage_gb` | integer \| null | no | 0–10000000 |
| `guest_minutes` | integer \| null | no | 0–10000000 |
| `features` | string[] | no |  |
| `active` | boolean | no |  |
| `sort` | integer | no | 0–1000 |
| `content` | object[] | no |  |

**Response:** **200** `{ data: object }` · errors: 401, 403, 404, 422

### GET /platform/site

Every website page and language, with when it was last edited.

**Access:** Platform admin

**Response:** **200** `{ data: object[] }` · errors: 401, 403

### GET /platform/site/{page}/{locale}

One page in one language, with its default text.

**Access:** Platform admin

**Response:** **200** `{ data: object }` · errors: 401, 403

### PUT /platform/site/{page}/{locale}

Replace the text of one page in one language.

**Access:** Platform admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `content` | string[] | yes |  |

**Response:** **200** `{ data: object }` · errors: 401, 403, 422

### DELETE /platform/site/{page}/{locale}

Reset one page in one language to its default text.

**Access:** Platform admin

**Response:** **200** `{ data: object }` · errors: 401, 403

### GET /platform/contact-messages

Messages sent through the website contact form.

**Access:** Platform admin

**Query parameters**

| Name | Type | Required | Notes |
|---|---|---|---|
| `status` | string | no | one of: `open`, `handled` |

**Response:** **200** `{ data: string[] }` (paginated: `links`, `meta`) · errors: 401, 403, 422

### PATCH /platform/contact-messages/{contactMessage}

Mark a contact message handled / open.

**Access:** Platform admin

**Request body (JSON)**

| Field | Type | Required | Notes |
|---|---|---|---|
| `handled` | boolean | yes |  |

**Response:** **200** `{ data: object }` · errors: 401, 403, 404, 422

## Data models

The objects returned inside `data`. `?` after a type = may be `null`.

### AccessLinkResource

| Field | Type | Notes |
|---|---|---|
| `id` | string |  |
| `type` | AccessLinkType | one of: `private`, `guest`, `invite`, `passwordless`; access links. \| \| \|---\| \| `private` <br/> Opens only for signed-in active members of the organization; grants nothing. \| \| `guest` <br/> Lets anyone in as a named guest of the organization until the guest expires. \| \| `invite` <br/> Single-use invitation of one phone number into the organization with a role. \| \| `passwordless` <br/> Short-lived link that signs one existing member in without a password. \| |
| `label` | string? |  |
| `role` | OrgRole \| null |  |
| `phone` | string? |  |
| `user` | object? |  |
| `room` | object? | Destination room (private and guest links). |
| `permissions` | object? | Guest links: what their guests may use. |
| `requires_approval` | boolean |  |
| `max_uses` | integer? |  |
| `uses_count` | integer |  |
| `status` | string | one of: `revoked`, `expired`, `used`, `active` |
| `expires_at` | string (date-time)? | null = never expires (private links). |
| `revoked_at` | string (date-time)? |  |
| `created_at` | string (date-time)? |  |

### AttendanceSessionResource

| Field | Type | Notes |
|---|---|---|
| `id` | string |  |
| `scheduled_session` | ScheduledSessionResource |  |
| `membership` | MembershipResource |  |
| `status` | AttendanceStatus | one of: `on_time`, `late`, `absent`, `partial`, `excused`, `pending_review`; statuses. Pending review = no verified join yet and the verification window is still open. |
| `counted_late_seconds` | integer? |  |
| `calculated_status` | AttendanceStatus | one of: `on_time`, `late`, `absent`, `partial`, `excused`, `pending_review`; statuses. Pending review = no verified join yet and the verification window is still open. |
| `calculated_counted_late_seconds` | integer? |  |
| `raw_late_seconds` | integer? |  |
| `first_join_at` | string (date-time)? |  |
| `last_leave_at` | string (date-time)? |  |
| `connected_seconds` | integer |  |
| `disconnected_seconds` | integer |  |
| `break_seconds` | integer |  |
| `idle_seconds` | integer |  |
| `early_leave_seconds` | integer |  |
| `disconnect_count` | integer |  |
| `finalized_at` | string (date-time)? |  |
| `corrected` | boolean |  |
| `corrections` | object[] |  |
| `events` | string | Set by the detail endpoint via setRelation(): the member's connection events around the session. |

### InvoiceResource

| Field | Type | Notes |
|---|---|---|
| `id` | string |  |
| `number` | string |  |
| `kind` | string | one of: `trial`, `change`, `renewal`; trial \| change \| renewal |
| `status` | string | one of: `trial`, `pending`, `open`, `paid`, `void`; trial \| pending (checkout not finished) \| open (renewal to pay) \| paid \| void |
| `plan` | string |  |
| `from_plan` | string? | The plan before this invoice ("Starter → Academy"); null for renewals. |
| `interval` | string? | month \| year; null for the trial |
| `seats` | integer |  |
| `subtotal` | integer | Minor units of `currency`. |
| `credit` | integer | Unused time of the previous paid period. |
| `amount` | integer |  |
| `currency` | string |  |
| `period_start` | string? |  |
| `period_end` | string? |  |
| `due_at` | string? |  |
| `paid_at` | string? |  |
| `payable` | boolean |  |
| `last_error` | string? | Why the last payment attempt failed. |
| `created_at` | string |  |

### MembershipResource

| Field | Type | Notes |
|---|---|---|
| `id` | string |  |
| `role` | OrgRole | one of: `admin`, `mentor`, `student`; Roles inside one organization (). Platform super admin is a user flag; guests are not members. |
| `status` | MembershipStatus | one of: `invited`, `active`, `suspended`, `deactivated`; \| \| \|---\| \| `invited` <br/>  \| \| `active` <br/>  \| \| `suspended` <br/>  \| \| `deactivated` <br/> Removed from the organization; kept so historical attendance stays attributable. \| |
| `user` | object |  |
| `teams` | object[] |  |
| `mentors` | string | Students in a list: the active mentors of their teams. |
| `last_seen_at` | string? | Lists only: when the member was last connected (null = never). |
| `sessions_revoked_at` | string (date-time)? | Last time an admin signed this member out of the organization on every device. |
| `organization` | OrganizationResource |  |
| `created_at` | string (date-time)? |  |

### OrganizationResource

| Field | Type | Notes |
|---|---|---|
| `id` | string |  |
| `name` | string |  |
| `slug` | string |  |
| `timezone` | string |  |
| `status` | AccountStatus | one of: `active`, `suspended`, `pending`, `rejected`; Status of a user account or an organization (pending/rejected: self-registered organizations awaiting or denied platform approval). |
| `min_attendance_percent` | integer | Every member sees the minimum their attendance is held to. |
| `rules` | object | ... and the rules that shape their day (breaks, idle time, recording notice, sign-in codes). |
| `settings` | object |  |
| `created_at` | string (date-time)? |  |
| `student_count` | string? |  |
| `rejection_reason` | string? |  |
| `contact` | object? |  |

### RecordingResource

| Field | Type | Notes |
|---|---|---|
| `id` | string |  |
| `workspace_id` | string |  |
| `room_id` | string |  |
| `room_name` | string |  |
| `started_by` | object |  |
| `status` | string | one of: `recording`, `ready`, `failed`; recording \| ready \| failed |
| `started_at` | string |  |
| `ended_at` | string? |  |
| `size_bytes` | integer? |  |
| `duration_seconds` | integer? |  |
| `upload_status` | string? | one of: `pending`, `uploading`, `uploaded`, `retrying`, `failed`, `null`; pending \| uploading \| uploaded \| retrying \| failed; null while recording or when no file was produced |
| `upload_attempts` | integer |  |
| `upload_progress` | integer | Bytes confirmed by Drive. |
| `next_attempt_at` | string? |  |
| `last_error` | string? | drive_access_revoked \| drive_not_connected \| drive_permission_denied \| drive_quota_exceeded \| drive_not_found \| drive_unavailable \| recording_file_missing \| recording_failed |
| `drive_file_id` | string? |  |
| `drive_url` | string? | Opens in Drive with the connected account's sharing rules; never public by default. |
| `uploaded_at` | string? |  |

### RoomResource

| Field | Type | Notes |
|---|---|---|
| `id` | string |  |
| `name` | string |  |
| `privacy` | RoomPrivacy | one of: `public`, `private`; public rooms are open to every member (guests only if allowed); private rooms to admins and listed members. |
| `guests_allowed` | boolean |  |
| `bounds` | object |  |
| `microphone_allowed` | boolean |  |
| `camera_allowed` | boolean |  |
| `screen_share_allowed` | boolean |  |
| `recording_allowed` | boolean |  |
| `members` | object[] | Loaded only for admins: who may enter a private room. |
| `created_at` | string (date-time)? |  |

### ScheduleExceptionResource

| Field | Type | Notes |
|---|---|---|
| `id` | string |  |
| `kind` | ExceptionKind | one of: `holiday`, `leave`, `absence`; holidays, approved absences and leave, as whole days in the session's local calendar. |
| `membership` | MembershipResource |  |
| `starts_on` | string |  |
| `ends_on` | string |  |
| `reason` | string? |  |
| `created_at` | string (date-time)? |  |

### ScheduleResource

| Field | Type | Notes |
|---|---|---|
| `id` | string |  |
| `name` | string |  |
| `kind` | ScheduleKind | one of: `weekly`, `one_off`; recurring weekly schedules and one-off (extra) sessions. |
| `membership` | MembershipResource |  |
| `team` | TeamResource \| null |  |
| `room` | RoomResource \| null |  |
| `days` | integer[]? |  |
| `starts_on` | string |  |
| `ends_on` | string? |  |
| `start_time` | string |  |
| `end_time` | string |  |
| `timezone` | string? |  |
| `grace_minutes` | integer |  |
| `min_attendance_minutes` | integer? |  |
| `break_minutes` | integer |  |
| `created_at` | string (date-time)? |  |
| `updated_at` | string (date-time)? |  |

### ScheduledSessionResource

| Field | Type | Notes |
|---|---|---|
| `id` | string |  |
| `schedule_id` | string |  |
| `membership` | MembershipResource |  |
| `room` | RoomResource \| null |  |
| `local_date` | string |  |
| `starts_at` | string (date-time) |  |
| `ends_at` | string (date-time) |  |
| `timezone` | string |  |
| `policy` | object |  |
| `state` | SessionState | one of: `scheduled`, `excused`, `cancelled`; Whether a scheduled session is expected. Attendance outcome (on time, late, absent …) is computed separately. |
| `exception_id` | string? |  |
| `recordings` | RecordingResource[] | Session details only: recordings of its room while it ran that the viewer may see. |

### TeamResource

| Field | Type | Notes |
|---|---|---|
| `id` | string |  |
| `name` | string |  |
| `members_count` | integer |  |
| `members` | MembershipResource[] |  |
| `created_at` | string (date-time)? |  |

### WorkspaceResource

| Field | Type | Notes |
|---|---|---|
| `id` | string |  |
| `name` | string |  |
| `map` | object |  |
| `rooms` | RoomResource[] |  |
| `created_at` | string (date-time)? |  |
| `updated_at` | string (date-time)? |  |

## Value lists

Fixed values used by the fields above.

| Name | Values |
|---|---|
| AccessLinkType | `private`, `guest`, `invite`, `passwordless` |
| AccountStatus | `active`, `suspended`, `pending`, `rejected` |
| AttendanceStatus | `on_time`, `late`, `absent`, `partial`, `excused`, `pending_review` |
| ConversationKind | `general`, `mentors`, `team`, `room`, `direct` |
| CorrectionRequestStatus | `pending`, `applied`, `dismissed` |
| ExceptionKind | `holiday`, `leave`, `absence` |
| MembershipStatus | `invited`, `active`, `suspended`, `deactivated` |
| OrgRole | `admin`, `mentor`, `student` |
| RecordingStatus | `recording`, `ready`, `failed` |
| RoomPrivacy | `public`, `private` |
| ScheduleKind | `weekly`, `one_off` |
| SessionState | `scheduled`, `excused`, `cancelled` |
| UploadStatus | `pending`, `uploading`, `uploaded`, `retrying`, `failed` |
