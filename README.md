# WorkTrack — Frontend

Single-page application for work-from-home attendance. Employees check in and
out with a photo taken on the spot; HR monitors every record and manages
employee accounts.

This repository contains **only** the frontend. It consumes the backend REST
API and holds no business logic of its own: the server owns the clock, the
authorization rules and the attendance records.

## Table of contents

- [Features](#features)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Environment variables](#environment-variables)
- [Backend API dependency](#backend-api-dependency)
- [Local development](#local-development)
- [Generating API types](#generating-api-types)
- [Testing](#testing)
- [Conventions](#conventions)

## Features

**Employee**

- Check in with a camera photo and an optional note; the server records the time
- Check out with a second photo
- Today's status with the department's work schedule (hours, work days, when
  lateness starts); on a day off the check-in is hidden
- History with a date-range filter and pagination
- Change own password

**HR admin**

- Employee directory: search, department and status filters, sorting, pagination
- Create and edit employees; activate and deactivate accounts
- Manage departments and work schedules (create, edit, delete); a schedule is
  assigned per department and sets start time, late tolerance and work days
- Attendance monitoring across all employees, with both proof photos
- Daily summary: active employees, checked in, on time, late, not checked in

Attendance is **read-only for HR by design**. There are no edit or delete
actions anywhere, and the API exposes none.

## Architecture

Clean architecture in four layers. Dependencies point inwards only.

```
src/
├── core/          env config, AppException and error codes, generated API types
├── common/        DI container, HTTP client and interceptors, zustand store, hooks
├── domain/        request DTOs and repository interfaces — no infrastructure
├── data/          response models, data sources (endpoints), repository implementations
└── presentation/  router, guards, layouts, TanStack Query hooks, components, pages
```

Rules enforced by review:

- `domain` imports no infrastructure; `data` never imports `presentation`
- Only data sources talk to the HTTP client; components never call Axios
- `presentation` resolves repository **interfaces** from the DI container, never
  concrete data sources
- Repositories return `Either<TAppException, T>` (fp-ts); query hooks unwrap it,
  turning `Left` into a thrown `AppException`
- Every tsyringe constructor parameter carries an explicit `@inject` token
- Filters and pagination live in URL search params, so any view is shareable

### Session handling

The access token lives **in memory only** — never `localStorage`, never
`sessionStorage`, never a persisted store. The refresh token is an httpOnly
cookie the browser manages; credentials are sent on `/auth/*` routes only.

On a `401`, one shared refresh runs and the request is retried once. If the
refresh fails, the session ends and the user returns to `/login`. Route guards
are a convenience only: the backend enforces authorization.

### Stack

Vite · React · TypeScript (strict) · React Router · TanStack Query ·
React Hook Form + Zod · Axios · Tailwind CSS · tsyringe · fp-ts · zustand ·
Vitest + React Testing Library + MSW

## Prerequisites

- Node.js 22 or newer
- pnpm 12 (`corepack enable` picks up the version pinned in `package.json`)
- A running backend — see below

## Environment variables

Copy the example file and adjust it:

```bash
cp .env.example .env.local
```

| Variable | Required | Used by | Description |
|---|---|---|---|
| `VITE_API_BASE_URL` | yes | the app, at **build time** | Base URL of the API, including the `/api/v1` prefix |
| `OPENAPI_URL` | no | `pnpm generate:api` only | Where the OpenAPI document is served |

Both are read at build time. `VITE_API_BASE_URL` is baked into the bundle, so
changing it means restarting `pnpm dev` or rebuilding.

The app refuses to start without `VITE_API_BASE_URL`: `src/core/constants/env.ts`
throws rather than falling back to a guessed URL. A blank page on first run
almost always means `.env.local` is missing.

## Backend API dependency

| | |
|---|---|
| Repository | `be-attendance` |
| API version | `v1` — every path is prefixed `/api/v1` |
| Default origin | `http://localhost:8080` |
| Swagger UI | `http://localhost:8080/api/docs` |
| OpenAPI JSON | `http://localhost:8080/api/docs-json` |

Start it from its own clone, typically with `docker compose up`. Its Swagger UI
is the contract this frontend is written against, and its README lists every
route.

One setting on the backend must match this app: **CORS.** `FRONTEND_ORIGIN`
must list the exact origin the browser loads the app from —
`http://localhost:5173` in development. A mismatch shows up as "Cannot reach the
server", because the browser blocks the response before Axios ever sees it.

## Local development

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

The dev server listens on <http://localhost:5173>.

| Command | What it does |
|---|---|
| `pnpm dev` | Dev server with HMR on :5173 |
| `pnpm build` | Type check, then production build into `dist/` |
| `pnpm preview` | Serve the production build locally |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | `tsc -b`, no emit |
| `pnpm test` | Vitest, once |
| `pnpm test:watch` | Vitest in watch mode |
| `pnpm generate:api` | Regenerate API types from `OPENAPI_URL` |

## Generating API types

Response shapes come from the backend's OpenAPI document rather than being
hand-written:

```bash
# with the backend running
pnpm generate:api
```

This rewrites `src/core/types/generated/schema.ts`, which **is committed** so
the project builds without a backend. Regenerate it whenever the API changes,
and review the diff — a removed field is a breaking change.

## Testing

```bash
pnpm test
```

Vitest with React Testing Library and jsdom. HTTP is mocked at the network
boundary with MSW (`tests/msw/`), so **no backend is required** and no test
reaches a real server. Each test declares the endpoints it expects with
`server.use()`; there are no shared default handlers.

Coverage focuses on behaviour that is easy to break: the refresh interceptor's
retry-once-then-log-out rule, error-code-to-field mapping, `DataTable` states,
`FormField` errors, date formatting in Asia/Jakarta, and the multipart shape of
check-in and check-out.

## Conventions

- Files are kebab-case; pages are `pages/<area>/index.tsx` with a default export
- Pages never import from other pages; shared UI lives in `presentation/components`
- Branch on the error `code`, never on `message`
- Lists return `{ data, meta }`; errors return only
  `{ statusCode, code, message, timestamp }`, with the request ID in the
  `X-Request-Id` response header
- Dates are `YYYY-MM-DD`, timestamps are ISO UTC, and everything is displayed in
  Asia/Jakarta regardless of the browser's timezone
- `photoUrl` needs the bearer token: it is fetched as a blob through
  `AuthenticatedImage`, never placed in an `<img src>`
- Every data view has a loading, an empty and an error state
- Mock data is for tests only; nothing fixture-shaped ships at runtime
