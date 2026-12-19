# How cirvo works — simple guide

The diagrams are written in Mermaid. GitHub shows them as pictures, and so does VS Code with the
"Markdown Preview Mermaid Support" extension.

---

## 1. The big picture: four programs

```mermaid
flowchart LR
    B["🌐 Browser<br/>(apps/web — React)"]
    L["Laravel API<br/>(later — mocked now by MSW)"]
    W["🗺️ World server<br/>(apps/world — Node + Colyseus)"]
    K["🎥 LiveKit<br/>(Docker image)"]
    R["🔔 Reverb<br/>(Laravel realtime — later)"]

    B -- "HTTP: login, lists, tokens" --> L
    B -- "WebSocket: walking, who is where" --> W
    B -- "WebRTC: audio / video / screen" --> K
    R -- "WebSocket: live updates, notifications" --> B
    L -- "internal API: layouts, recordings" --> W
```

| Program | Folder | What it does |
| --- | --- | --- |
| **Web app** | `apps/web` | Everything you see: pages, buttons, the map drawing. It runs in the browser. |
| **World server** | `apps/world` | The judge of the 2D office. It knows where everyone stands and refuses illegal moves. |
| **LiveKit** | Docker image | Carries the sound, the camera video and the screen share between people. |
| **Laravel API** | not built yet | Users, permissions, the database, tokens. |

**Why does it work without Laravel?** The web app has a **mock backend** (MSW, Mock Service
Worker). MSW catches each API request inside the browser and answers as Laravel would, following
the files in `docs/api/*-contract.md`. When Laravel is ready, we turn MSW off and nothing else
changes.

---

## 2. Why are `web` and `world` separate apps?

| | Web app (`apps/web`) | World server (`apps/world`) |
| --- | --- | --- |
| Runs where | In each user's **browser** | On **one server** |
| Job | Show things and send clicks | Hold the **truth**: positions, rooms, who may enter |
| Can it be trusted? | No: a user can change code in their own browser | Yes: users cannot touch it |
| Traffic | A request now and then | Many tiny messages per second (every step) |

- **Security (SRS §13.4):** the browser only *asks* "can I step here?". The world server checks
  the walls and the private rooms, and answers yes or no. If the check lived in the browser, anyone
  could cheat.
- **Performance (SRS §11):** avatar movement is very chatty. The SRS says not to send it through
  Laravel, so it gets its own small, fast server.
- **Scaling:** when the office gets busy, you add more world servers without touching the website.

---

## 3. Docker: what is in the root?

- **`Dockerfile`** (one in `apps/web`, one in `apps/world`): a recipe that packs one app into an
  **image**, a box with everything it needs to run on any server.
- **`docker-compose.yml`** (repo root): a list of all the boxes and their ports, so one command
  starts the whole system.

```mermaid
flowchart TB
    C["docker-compose.yml"] --> WEB["web image → port 8080<br/>(built website, served by nginx)"]
    C --> WORLD["world image → ports 4000 + 4001"]
    C --> LK["livekit/livekit-server → ports 7880-7882"]
```

**Why run them one by one while developing?**

| Program | How we run it in development | Why |
| --- | --- | --- |
| web | `npm run dev` | Hot reload: save a file and the page updates at once. The Docker image would need a rebuild for every change. |
| world | `npm run dev` | Same reason (`tsx watch` restarts on save). |
| LiveKit | `docker compose up -d livekit` | We don't write LiveKit, we only use it, so the ready-made image is the easiest way. |

`docker compose up` with everything is for production-like runs: no hot reload, real builds.

---

## 4. Feature: the 2D office

**Libraries:**

| Where | Library | Job |
| --- | --- | --- |
| World server | `@colyseus/core` + `@colyseus/schema` | Rooms over WebSocket. It sends only what *changed* to every player. |
| World server | `jose` | Checks the world token (JWT). |
| World server | `zod` | Checks every message ("step to x, y"). |
| Browser | `@colyseus/sdk` | Connects to the world server. |
| Browser | `pixi.js` + `pixi-viewport` | Draws the map and the avatars fast (WebGL), with drag and zoom. |
| Browser | `easystarjs` | Click-to-walk: finds the shortest path around walls. |
| Maps | Tiled JSON (`apps/world/maps/templates`) | The 3 office layouts. |

```mermaid
sequenceDiagram
    participant B as Browser (Nour)
    participant L as Laravel (mock)
    participant W as World server
    participant O as Other browsers

    B->>L: POST /world/token
    L-->>B: signed token (who + which organization + role)
    B->>W: join "office" with the token
    W-->>B: the map of my organization + everyone's positions
    B->>B: press → : avatar moves at once (prediction)
    B->>W: step {x, y}
    alt allowed
        W-->>O: Nour's new position
    else wall / private room / too fast
        W-->>B: correction (avatar snaps back)
    end
```

- **One office per organization:** the world server makes a separate room for each organization
  (`filterBy organizationId`), so organizations never see each other.
- **Per-organization layout:** the admin picks a template and renames rooms on the Rooms page.
  Laravel (the mock for now) sends it to the world server's internal API on port **4001**, and the
  new map goes live to everyone inside.

---

## 5. Feature: live calls (audio, video, screen share)

**Libraries:** `livekit-client` in the browser; the `livekit/livekit-server` Docker image.

**The idea:** everyone in an organization joins **one** LiveKit room, but you only **subscribe**
to (listen to and watch) the people near you. The world server already knows who is near you.

```mermaid
sequenceDiagram
    participant B as Browser (Sara)
    participant L as Laravel (mock)
    participant K as LiveKit
    participant W as World server

    B->>L: POST /media/token
    L-->>B: LiveKit token (room office-orgId)
    B->>K: connect (autoSubscribe OFF)
    W-->>B: positions of everyone
    B->>B: proximity.ts → "my audience" =<br/>same room, or ≤ 3 tiles in open space
    B->>K: subscribe to my audience only
    Note over B,K: someone walks away → unsubscribe → silence
    B->>K: mic / camera / screen ON (buttons)
    K-->>B: their audio + video tracks → call tiles
```

- **Why not just join everyone?** It saves bandwidth, and it works like a real office: you hear
  only the people around you.
- **Code:** `apps/web/src/modules/media` (`MediaSession`, `useOfficeCall`) and
  `modules/world/utils/proximity.ts`.

---

## 6. Feature: recordings

**Libraries:** TanStack Query (loading, refreshing), Colyseus (the notice), and MSW (simulates the
upload worker).

```mermaid
sequenceDiagram
    participant H as Host browser (admin/mentor)
    participant L as Laravel (mock)
    participant W as World server
    participant P as Everyone in that room

    H->>L: POST /recordings {room}
    L->>W: PUT /offices/org/recordings/id {room, by}
    W-->>P: state.recordings changed
    P->>P: 🔴 "This room is being recorded · Sara"
    H->>L: POST /recordings/id/stop
    L->>W: DELETE …/recordings/id
    W-->>P: notice removed
    Note over L: recording → Queued → upload worker (section 7)
```

- **Why does the notice go through the world server?** The world server is the one place every
  browser in that room is connected to, so the notice reaches all of them at once, on any browser.
- **Later:** Laravel starts **LiveKit Egress**, which records the call into an MP4 file. That is
  the real "recording". The mock only pretends to record.

---

## 7. Feature: Google Drive uploads

```mermaid
stateDiagram-v2
    [*] --> Recording: host presses Record
    Recording --> Queued: host stops (file finalized)
    Queued --> Uploading: Drive is connected
    Uploading --> Uploaded: 100% → Drive file id + link saved
    Uploading --> Retrying: temporary error (network)
    Retrying --> Uploading: after backoff wait (resumes, same file)
    Uploading --> Failed: Drive full / access revoked
    Failed --> Queued: admin presses Retry
```

| Step | Who does it (real) | Now (mock) |
| --- | --- | --- |
| Connect Drive | Laravel: Google OAuth 2.0, scope `drive.file`, refresh token stored encrypted | Connects at once |
| Choose folder | Google Picker API | Type the folder path |
| Upload | Laravel queue job: resumable upload, retries with backoff | `mocks/server/recordings.ts` simulates it over time |
| Tell the page | Reverb event `recording.updated` | Same event (mock realtime) + refresh every 1.5 s during uploads |
| Failure alert | Notification to admins | Same (bell) |

- **No duplicate files:** each recording keeps one Drive file id, so a retry continues the same
  file and never creates a second one (SRS §13.3).
- **Code:** `apps/web/src/modules/recordings` and `docs/api/recordings-contract.md`.

---

## 8. Feature: exports (CSV and PDF)

All of this happens **in the browser**; no server is needed.

| Format | Library | How |
| --- | --- | --- |
| CSV | `papaparse` | The table rows become CSV text. A BOM is added so Excel shows Arabic correctly, then the browser downloads the file. |
| PDF | `react-to-print` | Renders a print-friendly version of the report (`PrintableReport`) and opens the browser's "Save as PDF". |
| Menu | `radix-ui` DropdownMenu | The Export ▾ button. |

```mermaid
flowchart LR
    T["Table data<br/>(ExportDocument: title + columns + rows)"] --> C["papaparse → .csv file"]
    T --> P["PrintableReport → react-to-print → PDF"]
```

The code is in `shared/components/organisms/ExportButton` and `shared/utils/export.ts`. Each
column can be marked CSV-only or PDF-only.

---

## 9. Live updates, notifications and chat

**Libraries:** `laravel-echo` + `pusher-js` in the browser, talking to **Laravel Reverb** (a
WebSocket server). In development, MSW pretends to be Reverb.

```mermaid
sequenceDiagram
    participant A as Admin browser
    participant L as Laravel
    participant R as Reverb
    participant S as Student browser

    S->>R: subscribe private channel (allowed by Laravel)
    A->>L: correct Nour's attendance
    L->>R: broadcast "attendance.corrected" to Nour
    R-->>S: event arrives → bell updates, list reloads
```

| Channel | Event | What the page does |
| --- | --- | --- |
| `organization.{id}.attendance` | `attendance.updated` | Reloads attendance lists |
| `organization.{id}.recordings` | `recording.updated` | Reloads recordings + Drive state |
| `App.Models.User.{id}` | notification | Adds it to the bell (and a desktop alert if you allowed it) |

- **Mock limit:** the mock Reverb lives inside the browser, so live updates travel only between
  **tabs of the same browser**. With real Reverb they reach every device.
- **Chat is not built yet** (next service). It will use the same pieces: messages saved by
  Laravel, and delivered live on a channel per conversation through Reverb.

---

## 10. Which server is needed for what (local testing)

| Feature | web (`npm run dev`) | world (`npm run dev`) | LiveKit (Docker) |
| --- | :---: | :---: | :---: |
| Pages, exports, notifications, Drive page | ✅ | | |
| 2D office | ✅ | ✅ | |
| Recording notice | ✅ | ✅ | |
| Calls (mic, camera, screen) | ✅ | ✅ | ✅ |
