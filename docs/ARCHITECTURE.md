# Web Architecture & Conventions (`apps/web`)

## 1. Folder structure

```
src/
├── app/                      # Application shell (no business logic)
│   ├── App.tsx
│   ├── providers/            # AppProviders, ReactQueryProvider, ThemeProvider
│   └── router/               # Route tree, guards, route paths
├── config/                   # Typed, validated env (env.ts)
├── services/                 # Cross-cutting infrastructure
│   └── api/                  # ApiClient, AxiosConfig, responseService, tokenService
├── components/               # Shared, business-agnostic UI (Atomic Design)
│   ├── atoms/                # Button, Input, Label, Spinner… (shadcn/ui primitives live here)
│   ├── molecules/            # FormField, SearchBox… (atoms combined)
│   ├── organisms/            # Header, Sidebar, DataTable… (molecules combined)
│   └── templates/            # AuthLayout, AppLayout… (page skeletons with slots)
├── modules/                  # Feature modules (MVC), one folder per domain
│   └── <module>/
│       ├── models/           # M: types, zod schemas, DTO ↔ domain mappers
│       ├── services/         # Data access: API calls via ApiClient only
│       ├── controllers/      # C: hooks (TanStack Query/Zustand) exposing view state + actions
│       ├── views/            # V: pages; compose components, call ONE controller, no fetching
│       ├── components/       # Module-specific organisms (optional)
│       ├── store/            # Module Zustand store (optional)
│       ├── routes.tsx        # Module route objects
│       └── index.ts          # Public API: only this is imported by other modules
├── hooks/                    # Generic reusable hooks (useDebounce…)
├── lib/                      # Pure helpers (cn, formatters)
├── styles/                   # globals.css: Tailwind + design tokens
├── types/                    # Global shared types
└── test/                     # Test setup and utilities
```

## 2. MVC rules for modules

| Layer | May import | Must not |
|---|---|---|
| `models` | `zod`, other models | React, services, components |
| `services` | `@/services/api`, own `models` | React, stores, components |
| `controllers` | own `services`, `models`, `store`; TanStack Query; Zustand | JSX markup, axios directly |
| `views` | `@/components/*`, own `controllers`, own `components` | `services`, `ApiClient`, axios |

- Views stay thin: `const vm = useLoginController(); return <AuthLayout>…</AuthLayout>`.
- Query keys live in the module's `models/<module>.keys.ts`.
- Modules talk to each other only through `modules/<other>/index.ts`.
- Server state goes in TanStack Query. Client/UI/world state goes in Zustand. Do not copy server data into Zustand.

## 3. Atomic Design rules

- **Atoms** cannot import molecules, organisms or templates. **Molecules** may import atoms only, and so on down the chain.
- `components/` is business-agnostic: no module imports and no API calls.
- Each level has an `index.ts` barrel; import via `@/components/atoms` etc.
- shadcn/ui (`npx shadcn add <x>`) installs into `components/atoms` (configured in `components.json`).
  If a generated component is really a molecule or organism (e.g. Dialog, DataTable), move it to that level.

## 4. Design system (Tailwind v4)

- Tokens live in `src/styles/tokens/`: `primitives.css` (raw palette) and `theme.css` (semantic tokens exposed
  through `@theme`). The full Figma → utility mapping is in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).
- Use **semantic** utilities only: `bg-action-primary`, `text-fg-default`, `border-line`, `rounded-8`, `text-body-2`.
  Tailwind's default palette is disabled; hex values in components are **not allowed**.
- Component variants are defined with `class-variance-authority` (`cva`); merge classes with `cn()` from `@/lib/cn`.
- Prefer logical properties (`ms-`, `me-`, `ps-`, `pe-`) over `ml-`/`mr-` so RTL stays possible.
- Accessibility: visible focus ring (`focus-visible:ring-ring`), labels for every input, keyboard-reachable controls.

## 5. API layer

- `AxiosConfig.ts` creates the single axios instance (base URL, headers, interceptors).
- `tokenService.ts` is the only code that reads or writes the auth token.
- `responseService.ts` unwraps Laravel `{ data, meta }` responses and turns errors into `ApiError`
  (status, message, field `errors` for 422).
- `ApiClient.ts` exposes typed `get/post/put/patch/delete<T>()` and is used **only** by module `services/`.
- On 401 the token is cleared and an `auth:unauthorized` event is emitted; the auth module decides what happens next.

## 6. Naming

- Components: `PascalCase.tsx`; hooks: `useXxx.ts`; controllers: `useXxxController.ts`; views: `XxxView.tsx`;
  services: `xxx.service.ts`; models: `xxx.model.ts`; stores: `xxx.store.ts`.
- Tests sit next to the file: `Button.test.tsx`.
