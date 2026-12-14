# Kloudspot Crowd Management System — Frontend

A React + TypeScript single-page app for the Kloudspot Crowd Management technical assessment. It signs users in
against the Kloudspot API, shows live and historical crowd analytics for a selected site, lists visitor
entry/exit sessions with server-side pagination, and listens for real-time `alert` and `live_occupancy`
events over Socket.IO.

All business data comes from the staging backend. There are no mocks, fixtures or client-generated metrics.

---

## Features

| Area | What's implemented |
| --- | --- |
| **Login** | Email + password with client validation, show/hide password, loading state, inline API errors (401 → "Incorrect email or password"), redirect back to the page the user originally requested. |
| **Session** | JWT from `POST /api/auth/login` kept across refreshes and tabs; automatic sign-out when the token expires, on any `401`, or when the realtime server rejects the token; sign-out in one tab signs out the others. |
| **Protected routes** | `/overview` and `/entries` require a session; unknown routes inside the app show a 404 page. |
| **Site & day selection** | Site picker fed by `GET /api/sites`; day picker (previous/next/today, future days disabled). Calculations and display use the **site's timezone**. The selected site persists; the selected day persists per tab. |
| **Overview — KPIs** | Live Occupancy (socket), Today's Footfall, Average Dwell Time, each with an icon, skeleton, error + retry, and a comparison against the same elapsed window yesterday (or the previous full day) computed from a second API call. |
| **Overview — charts** | Hourly occupancy area chart with a **LIVE** marker and live data point; male/female donut showing each gender's share and average number on site; male vs female hourly trend. Tooltips, axis labels, and loading/empty/error states. |
| **Crowd Entries** | Visitor, gender, zone, entry, exit and dwell columns; **server-side pagination** (`pageNumber`/`pageSize`) with page size selector and ellipsis pager; page state in the URL; "Still inside" badge for open sessions today ("No exit recorded" for past days). |
| **Real-time** | One authenticated Socket.IO connection per session: connection-status pill, alert toasts (max 3, auto-dismiss), notification bell with unread count and history, live occupancy aggregated per site, reconnection handling, and listener cleanup. |
| **UX polish** | Responsive layout (collapsible sidebar on desktop, drawer on mobile), keyboard focus styles, skip link, ARIA labels/live regions, reduced-motion support, and a notice when the backend is responding slowly. |

## Technology stack

React 19 · TypeScript (strict) · Vite 8 · Tailwind CSS 4 · Recharts 3 · Axios · React Router 7 · Socket.IO
Client 4 · Lucide icons · Vitest · oxlint.

No component library was installed: the handful of primitives the app needs (button, card, badge, skeleton,
empty/error states) are small shadcn-style components in `src/components/ui`.

## Architecture

```
            ┌───────────── AuthProvider (token, claims, expiry, 401 handling)
            │
 BrowserRouter
   ├── /login ─────────── Login page
   └── ProtectedRoute
         └── AppLayout
               ├── SiteProvider     (GET /api/sites, selected site, selected day in site TZ)
               └── RealtimeProvider (one Socket.IO connection; status / occupancy / alerts contexts)
                     ├── /overview → useOverviewData → analytics.service (parallel POSTs)
                     └── /entries  → useAsync        → analytics.service (paginated POST)
```

* **Server data vs UI state.** REST data is loaded by `useAsync`, a small hook that aborts in-flight requests
  when inputs change, ignores stale responses, and exposes `loading / error / data / reload`. UI state (sidebar,
  popovers, toasts) stays local to its component.
* **Single API client.** `src/services/api.ts` holds the Axios instance (base URL, bearer header, timeout) and
  turns every failure into an `ApiError` with a message the UI can show. Components never call Axios
  directly.
* **Realtime isolation.** `socket.service.ts` manages the connection lifecycle. `realtime.normalize.ts` is the
  only code that knows about event payload shapes. `RealtimeContext` splits connection status, live occupancy
  and alerts into separate contexts, so a burst of alerts doesn't re-render the charts.
* **Rendering cost.** Charts and the table are memoised, Recharts animations are disabled, and the dashboard
  pages are lazy-loaded so the login bundle doesn't include Recharts.

### Folder structure

```
src/
├── App.tsx                  routes
├── main.tsx
├── index.css                Tailwind theme tokens (brand palette from Figma)
├── config/env.ts            validated environment configuration
├── types/                   api.ts (Swagger + observed fields), realtime.ts
├── services/
│   ├── api.ts               axios instance, auth header, 401 broadcast, error normalisation
│   ├── auth.service.ts      POST /api/auth/login
│   ├── sites.service.ts     GET  /api/sites
│   ├── analytics.service.ts POST /api/analytics/*
│   ├── socket.service.ts    Socket.IO connection lifecycle
│   └── realtime.normalize.ts  alert / live_occupancy payload validation
├── context/                 AuthContext, SiteContext, RealtimeContext
├── hooks/                   useAsync, useOverviewData, useNow, useSlowFlag, useDismiss
├── lib/                     time (timezone maths), format, token storage, pagination, cn
├── routes/ProtectedRoute.tsx
├── pages/                   Login, Overview, CrowdEntries, NotFound
└── components/
    ├── ui/                  Button, Card, Badge, Skeleton, States, SlowNotice
    ├── layout/              AppLayout, Sidebar, SiteSelector, DayPicker, NotificationBell, AlertToasts, …
    ├── dashboard/KpiCard.tsx
    ├── charts/              OccupancyChart, DemographicsDonut, DemographicsTrend
    ├── entries/             EntriesTable, Pagination
    └── brand/               Logo, Backdrop
```

## Getting started

Requirements: Node.js 20+ (developed on Node 22) and npm.

```bash
npm install
cp .env.example .env.local     # then set VITE_API_BASE_URL (staging value below)
npm run dev                    # http://localhost:5173
```

### Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | yes | REST API origin, no trailing slash. Staging: `https://hiring-dev.internal.kloudspot.com` |
| `VITE_SOCKET_URL` | no | Socket.IO origin. Defaults to `VITE_API_BASE_URL`. |

If `VITE_API_BASE_URL` is missing or invalid, the app shows an "Application is not configured" screen
instead of a blank page. No secrets are needed: credentials
are typed by the user at runtime. `.env*` files other than `.env.example` are git-ignored.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server with HMR |
| `npm run build` | Type-check (`tsc -b`) and production build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | TypeScript only |
| `npm run lint` | oxlint, warnings treated as errors |
| `npm test` | Vitest unit tests (normalizers, timezone maths, formatting, pagination) |

## Deployment (Vercel)

1. Import the repository in Vercel; it detects Vite automatically (build `npm run build`, output `dist`).
2. Add `VITE_API_BASE_URL` (and optionally `VITE_SOCKET_URL`) under **Project → Settings → Environment
   Variables**.
3. Deploy. `vercel.json` rewrites every path to `index.html`, so refreshing `/overview` or `/entries` works. It
   also sets basic security headers (`nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`) and long-lived
   caching for hashed assets.

The backend sends `Access-Control-Allow-Origin: *` and uses bearer tokens rather than cookies, so the app can
call it directly from any origin and needs no proxy.

## Authentication

* `POST /api/auth/login` with `{ email, password }` returns `{ token }`: an HS256 JWT valid for **1 hour** with
  claims `sub, email, name, role, iat, exp`. Wrong credentials return `401 { errorMessage: "Invalid credentials" }`.
* The backend sets **no cookies**, so an HttpOnly-cookie session isn't possible. The token is kept in
  `localStorage` so the session survives refreshes and new tabs. The trade-off is that script running on the
  page (XSS) could read it. Mitigations: the app never renders untrusted HTML, never logs tokens or
  credentials, decodes `exp` and signs out when it passes, and clears the token on any `401`.
* The token goes in `Authorization: Bearer …` via an Axios interceptor, and in the Socket.IO handshake `auth`
  payload.

Sign in with one of the staging accounts listed in the assessment brief. Credentials are deliberately not
stored in this repository.

## API integration

The Swagger document at `/api-docs` is the source of truth. Where it leaves a response undocumented, the
shapes below were confirmed against the live staging API. All analytics calls are `POST` with times as **UTC
epoch milliseconds**, and every request except login needs the bearer token.

| Endpoint | Request | Response used |
| --- | --- | --- |
| `POST /api/auth/login` | `{ email, password }` | `{ token }` |
| `GET /api/sites` | — | `[{ siteId, name, timezone, city, country, zones[{ zoneId, name, securityLevel }] }]` |
| `POST /api/analytics/footfall` | `{ siteId, fromUtc, toUtc }` | `{ footfall }` (count of entry events) |
| `POST /api/analytics/dwell` | `{ siteId, fromUtc, toUtc }` | `{ avgDwellMinutes, dwellRecords }` |
| `POST /api/analytics/occupancy` | `{ siteId, fromUtc, toUtc }` | `{ timezone, buckets[{ utc, local, avg }] }` *(observed)* |
| `POST /api/analytics/demographics` | `{ siteId, fromUtc, toUtc }` | `{ timezone, buckets[{ utc, local, male, female }] }` *(observed)* |
| `POST /api/analytics/entry-exit` | `{ siteId, fromUtc, toUtc, pageSize, pageNumber }` | `{ totalRecords, totalPages, pageNumber, pageSize, records[…] }` |

Entry/exit records contain `personId, personName, gender` *(observed, not in Swagger)*, `zoneId, zoneName,
severity, entryUtc, entryLocal, exitUtc|null, exitLocal|null, dwellMinutes|null`, newest first.

How the dashboard maps to the API:

* **"Today"** runs from local midnight in the site's timezone to *now*. A past day covers the full local day.
* **Comparisons** use the same endpoint over the previous day's matching window (e.g. 00:00–14:30 yesterday
  vs 00:00–14:30 today). They're requested after the headline values arrive, so they don't slow them down.
* **Demographics:** each bucket's `male`/`female` values are that hour's *average* visitors on site by gender
  (checked against the API: `male + female` equals the occupancy bucket's `avg`). The donut therefore shows
  the mean over the hours with visitors and each gender's share, never a sum of hourly averages.
* **Live Occupancy** shows the `live_occupancy` socket value when one has arrived. Until then it shows the
  latest hourly average from the occupancy API, labelled as such. For past days the card becomes **Peak
  Occupancy** (the highest hourly average that day).

## Socket.IO

What I verified on staging:

* Socket.IO **v4** on the API host, default path `/socket.io`, `websocket` transport (polling fallback enabled).
* Handshakes without a token fail with `connect_error: "Authentication error"`. With `auth: { token: <JWT> }`
  they connect.

Client behaviour (`services/socket.service.ts`, `context/RealtimeContext.tsx`):

* One connection per signed-in session, opened when the app shell mounts and closed on sign-out/unmount.
* Listeners for `alert` and `live_occupancy` are registered once per connection and removed in cleanup, so
  there are no duplicates (also checked under React StrictMode's double-mount).
* Automatic reconnection with exponential back-off (1s → 15s). The header pill shows
  Connecting / Live / Reconnecting / Disconnected / Error.
* An authentication failure stops retries and signs the user out, since the token is expired or invalid.
* Sites and zones in events are matched by id **or** name.
* Payloads pass through `realtime.normalize.ts`, which validates types, accepts common field spellings,
  unwraps `{ data }` envelopes and JSON strings, and **drops malformed events** instead of throwing.

Event handling:

* **`alert`** (entry/exit activity): normalised to action, severity, zone, site, person and time. It's
  added to the bell history (last 100) and, if it concerns the selected site, shown as a toast. Severity is
  colour-coded: high = red, medium = amber, low = blue.
* **`live_occupancy`**: updates are stored per zone, or per site when no zone is given. A site's live figure
  is its site-level value, or the sum of its zones' latest values, whichever is newer. It updates the KPI and
  the live point on the occupancy chart without refetching anything.

### Testing realtime locally

In development builds only, the connected socket is exposed as `window.__ksSocket` (excluded from production
bundles). To run a payload through the real listener → state → UI path from devtools:

```js
const s = window.__ksSocket
s.listeners('alert').forEach(fn => fn({ action: 'entry', zoneName: 'Dubai Mall HIGH Zone', siteId: '<siteId>', severity: 'high' }))
s.listeners('live_occupancy').forEach(fn => fn({ siteId: '<siteId>', count: 120 }))
```

## Known limitations

1. **Socket payload shapes are unconfirmed.** The brief names the events and describes their content, but
   neither Swagger nor any document I could reach defines the fields. The staging simulator that emits them
   was stopped: no events arrived during 75s+ of listening, and `GET /api/sim/start` returns `403 "You are not
   authorised to run simulation"` for the test account. The UI path was verified with synthetic payloads
   (above), and the normalizer accepts the likely field names. If the real payloads use different keys, only
   `realtime.normalize.ts` needs to change.
2. **No data since 30 Oct 2026.** Because the simulator is stopped, "Today" correctly shows zeros and empty
   charts. Pick **30 Oct 2026** or earlier in the day picker to see populated dashboards (e.g. Dubai Mall on
   30 Oct: 7,272 sessions).
3. **Backend latency.** Each analytics call took about 8–56s on staging during testing (the same requests
   timed with plain `curl`), well above the brief's 2–5s target. That latency is on the server side. The app
   fires requests in parallel, defers non-critical ones, waits up to 85s (the gateway gives up at about 90s),
   shows a "responding slowly" notice, and offers Retry on failure.
4. **`entryLocal`/`exitLocal` are UTC wall-clock strings**, while the occupancy/demographics `local` fields
   are in the site's timezone (e.g. `entryUtc` 19:36Z is labelled `19:36`, but Dubai local time is 23:36).
   The app formats all times from the `*Utc` epoch fields in the site timezone, so everything is consistent.
5. **No comparison for Live Occupancy**: no endpoint provides a matching live figure for yesterday, so the
   app doesn't make one up.
6. **Figma comments** (which hold the cURL notes) require a Figma sign-in and couldn't be read. The three
   prototype frames (Login, Overview, Crowd Entries) were reviewed and followed for layout, palette and
   components. The login photo was replaced by an SVG backdrop in the brand teal, because the photo asset
   couldn't be exported without signing in.
