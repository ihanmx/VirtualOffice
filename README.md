<div align="center">
  <img src="apps/web/src/assets/brand/logo-mark.png" alt="Cirvo logo" height="72" />

  <h1>Cirvo: Virtual Office</h1>

  <p>
    <strong>The office your team walks into, and the attendance that proves it.</strong><br />
    A multi-tenant virtual office for academies, bootcamps and remote teams.
  </p>

  <p>
    <a href="https://github.com/ihanmx/VirtualOffice/actions/workflows/web.yml"><img src="https://github.com/ihanmx/VirtualOffice/actions/workflows/web.yml/badge.svg?branch=main" alt="Web checks" /></a>
    <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white" alt="TypeScript 7" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  </p>

  <img src="apps/web/src/assets/office/office-render.png" alt="Illustration of the virtual office with meeting rooms, desks and people" width="720" />
</div>

## Overview

Mentors and students walk around a live 2D office, talk to the people near them and meet in rooms. Being
in the office is what counts as attendance: arrivals, lateness and connected time are measured on the
server and turned into reports, so nobody fills in a sheet.

Each organization has its own offices, members, schedules and data. The interface is available in
**English and Arabic** (right to left), in light and dark mode, on desktop and mobile.

**Contents:** [Features](#features) · [Roles](#roles) · [Tech stack](#tech-stack) ·
[Architecture](#architecture) · [Getting started](#getting-started) · [Scripts](#scripts) ·
[Documentation](#documentation) · [Contributing](#contributing)

## Features

### Virtual office

- Live 2D map: walk with the keyboard or click where you want to go; zoom, pan and full screen
- Voice and video with the people near you, and private calls inside meeting rooms
- Screen sharing, raised hands and room chat
- Host controls: mute, stop or allow screen sharing, lower hands
- Joining a session takes you to its room
- Several offices per organization, with public and private rooms and rules for each room

### Attendance

- Recorded automatically while a member is in the office
- Clear statuses: on time, late, absent, partial, excused and pending review
- A grace period per schedule and a minimum attendance percentage per organization
- A timeline of joins, leaves and corrections for each record
- Review requests, and corrections that need a reason

### Schedules and reports

- Weekly schedules for members or whole teams, with holidays, leave and exceptions
- Google Calendar connection
- Daily, weekly and monthly reports by member and team
- CSV export, printable reports and scheduled report emails

### Communication and recordings

- Direct messages, room chat and live notifications with optional desktop alerts
- Meeting recordings uploaded to the organization's own Google Drive, with upload status and retry
- A visible notice while a room is being recorded

### Access and security

- Sign-in with phone number and password, optional two-step verification by SMS
- Four kinds of access link: private room, guest, member invitation and passwordless sign-in
- Guests wait at the door until a host lets them in
- Signed-in devices can be reviewed and signed out
- Audit log with filters, data retention settings, personal data export and account deletion
- Platform staff need the organization's approval for support access

### Platform administration

- Review, approve, suspend and create organizations
- Manage subscription plans and platform settings
- Edit the public website's text in both languages, without a new release
- Answer website messages, request support access and read the platform audit log

### Public website

- Home, features, about, pricing, security, help center, careers, terms and contact pages
- Text and plans come from the backend; the main pages have built-in text if it cannot be reached

## Roles

| Role                   | What they do                                                                            |
| ---------------------- | --------------------------------------------------------------------------------------- |
| **Super admin**        | Runs the platform: organizations, plans, website text and settings                      |
| **Organization admin** | Manages members, teams, rooms, schedules, reports, recordings, access links and billing |
| **Mentor**             | Hosts sessions, follows their students' attendance and moderates meeting rooms          |
| **Student**            | Joins sessions and sees their own schedule, attendance and recordings                   |
| **Guest**              | Visits a room through a link, with the permissions that link gives                      |

The interface hides what a role cannot use, but the backend decides: it checks permissions on every
request.

## Tech stack

| Area               | Technology                                            |
| ------------------ | ----------------------------------------------------- |
| **App**            | React 19, TypeScript, Vite, React Router              |
| **Interface**      | Tailwind CSS 4, Radix UI, Recharts, FullCalendar      |
| **Data and forms** | TanStack Query and Table, Axios, React Hook Form, Zod |
| **2D office**      | PixiJS, EasyStar.js, WebSocket                        |
| **Calls**          | LiveKit (WebRTC)                                      |
| **Live updates**   | Laravel Echo with Reverb                              |
| **Languages**      | i18next (English, Arabic)                             |
| **Quality**        | Vitest, Testing Library, MSW, Oxlint, Prettier        |
| **Delivery**       | GitHub Actions, Docker, Vercel                        |

## Architecture

This repository holds the web client. The Laravel backend, which also provides the live world server, is a
separate project.

```mermaid
flowchart LR
    Web["Web client<br/>(apps/web)"]
    API["Laravel API"]
    World["World server"]
    Live["LiveKit"]
    Reverb["Laravel Reverb"]

    Web -- "HTTPS: data, permissions, tokens" --> API
    Web -- "WebSocket: movement, presence" --> World
    Web -- "WebRTC: voice, video, screen" --> Live
    Reverb -- "WebSocket: messages, notifications" --> Web
```

The server is the authority: it checks every step in the office, decides who may enter a room, and
calculates attendance.

```
apps/
  web/                  The web client
    src/
      app/              Providers and router
      modules/          One folder per domain: attendance, chat, world, platform…
      services/         API client and live connection
      shared/           Components, hooks and helpers used by several modules
      locales/          English and Arabic text
  world/                Standalone Colyseus world server from an earlier stage; the web client
                        now uses the backend's world server
docs/                   Architecture, design system, API reference and plans
docker-compose.yml      Local containers
```

## Getting started

### Requirements

- [Node.js](https://nodejs.org) 24 or newer
- Access to a running Virtual Office backend

### Run it locally

```bash
git clone https://github.com/ihanmx/VirtualOffice.git
cd VirtualOffice/apps/web
npm ci
cp .env.example .env.local
```

Set these values in `.env.local`. Vite then forwards API requests to the backend, so sign-in cookies work:

```env
DEV_API_PROXY_TARGET=https://<backend host>
VITE_API_BASE_URL=http://localhost:5173/api/v1
VITE_API_MOCKS=false
```

```bash
npm run dev
```

Open http://localhost:5173.

The live office, calls and live updates have their own settings, explained in
[`.env.example`](apps/web/.env.example). Never commit `.env.local`.

## Scripts

Run them from `apps/web`.

| Command             | What it does                                       |
| ------------------- | -------------------------------------------------- |
| `npm run dev`       | Start the development server                       |
| `npm run build`     | Check types and build for production               |
| `npm run preview`   | Serve the production build locally                 |
| `npm run test`      | Run the tests once (`test:watch` to keep watching) |
| `npm run typecheck` | Check TypeScript types                             |
| `npm run lint`      | Run Oxlint; warnings fail                          |
| `npm run format`    | Format the code (`format:check` only checks)       |
| `npm run ci`        | Everything the pull request checks run             |

## Documentation

| Document                                              | Content                                     |
| ----------------------------------------------------- | ------------------------------------------- |
| [Architecture](docs/ARCHITECTURE.md)                  | Folder structure, module rules, conventions |
| [Design system](docs/DESIGN_SYSTEM.md)                | Colours, type, spacing and components       |
| [API guide](docs/api/backend/06-API-GUIDE.md)         | Sign-in, errors, live connections           |
| [API reference](docs/api/backend/07-API-REFERENCE.md) | Every endpoint                              |
| [Status and next tasks](docs/NEXT_TASKS.md)           | What is done, on hold or waiting            |
| [Requirements (PDF)](Virtual_Office_SaaS_SRS_v1.pdf)  | Software requirements specification         |

## Contributing

1. Create a branch from `main`: `feature/<name>` or `fix/<name>`.
2. Follow the [architecture conventions](docs/ARCHITECTURE.md), and add text in both English and Arabic.
3. Run `npm run ci` from `apps/web`.
4. Open a pull request into `main`. GitHub Actions runs the same checks.
