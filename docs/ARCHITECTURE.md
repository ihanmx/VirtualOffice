# Web Architecture & Conventions (`apps/web`)

## 1. Folder structure

```
src/
├── app/                      # Application shell (no business logic)
│   ├── App.tsx
│   ├── providers/            # AppProviders, ReactQueryProvider, ThemeProvider, queryClient
│   └── router/               # Route tree, route paths
├── config/                   # Typed, validated env (env.ts)
├── services/
│   └── api/                  # ApiClient, AxiosConfig, responseService, tokenService
├── shared/                   # Used by MORE THAN ONE module
│   ├── components/           # Atomic Design
│   │   ├── atoms/            # Button, Input, Select, Label, Checkbox, Logo…
│   │   ├── molecules/        # FormField, PhoneInput, Alert…
│   │   ├── organisms/        # Navbar, Sidebar, DataTable…
│   │   └── templates/        # DashboardLayout…
│   ├── hooks/                # useTheme, useCountdown…
│   ├── utils/                # cn, phone…
│   ├── schema/               # zod schemas used by more than one module (access link…)
│   └── types/
├── modules/                  # One folder per domain; everything the domain needs lives inside it
│   └── <module>/
│       ├── api/              # HTTP calls via ApiClient
│       ├── components/       # Components used only by this module (flat, no atomic levels)
│       ├── guards/           # Route guards
│       ├── hooks/            # Module logic hooks
│       ├── pages/            # Full screens, one per route
│       ├── schema/           # zod schemas, form defaults
│       ├── types/            # Module types (forms, API DTOs)
│       ├── utils/            # Constants, mappers, static copy
│       ├── routes.tsx        # Module route objects
│       └── index.ts          # Public API: other modules import only from here
├── assets/                   # Images (brand…)
├── styles/                   # globals.css + tokens/
├── mocks/                    # Dev-only API mocks
└── test/                     # Test setup
```

## 2. Module rules

- A component used by one module lives in that module's `components/`. It moves to `shared/` only when a
  second module needs it.
- `pages/` compose shared components and module components. Data fetching is never done inline in pages.
- `api/` is the only place in a module that calls `ApiClient`.
- Modules talk to each other only through `modules/<other>/index.ts`.
- Server state goes in TanStack Query. Client/UI/world state goes in Zustand.

## 3. Atomic Design rules (shared components)

- **Atoms** cannot import molecules, organisms or templates. **Molecules** may import atoms only, and so on.
- `shared/components/` is business-agnostic: no module imports and no API calls.
- Each level has an `index.ts` barrel; import via `@/shared/components/atoms` etc.
- shadcn/ui (`npx shadcn add <x>`) installs into `shared/components/atoms` (configured in `components.json`).

## 4. Design system (Tailwind v4)

- Tokens live in `src/styles/tokens/`: `primitives.css` (raw palette) and `theme.css` (semantic tokens exposed
  through `@theme`). The full Figma → utility mapping is in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).
- Use **semantic** utilities only: `bg-action-primary`, `text-fg-default`, `border-line`, `rounded-8`, `text-body-2`.
  Tailwind's default palette is disabled; hex values in components are **not allowed**.
- Component variants are defined with `class-variance-authority` (`cva`); merge classes with `cn()` from
  `@/shared/utils/cn`.
- Prefer logical properties (`ms-`, `me-`, `ps-`, `pe-`) over `ml-`/`mr-` so RTL stays possible.
- Accessibility: visible focus state, labels for every input, keyboard-reachable controls.

## 5. API layer

- `AxiosConfig.ts` creates the single axios instance (base URL, headers, interceptors).
- `tokenService.ts` is the only code that reads or writes the auth token.
- `responseService.ts` unwraps Laravel `{ data, meta }` responses and turns errors into `ApiError`
  (status, message, `code`, field `errors` for 422).
- `ApiClient.ts` exposes typed `get/post/put/patch/delete<T>()` and is used **only** by module `api/` folders.
- On 401 the token is cleared and an `auth:unauthorized` event is emitted; the auth module decides what happens next.

## 6. Naming

- Components: `PascalCase.tsx`; pages: `XxxPage.tsx`; hooks: `useXxx.ts`; api: `xxx.api.ts`;
  schemas: `xxx.schema.ts`; types: `xxx.types.ts`; utils: `xxx.constants.ts`, `xxx.mappers.ts`.
- Tests sit next to the file: `Button.test.tsx`.
