# BoardGameShelf

### Your collection. Your next game night.

A responsive board game dashboard built with **React, TypeScript, and Vite**. Organize your shelf, find the right game for your group, and keep track of favorites lent to friends — all in your browser.

[![CI](https://github.com/lucka605/board-game-shelf/actions/workflows/ci.yml/badge.svg)](https://github.com/lucka605/board-game-shelf/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Storage](https://img.shields.io/badge/Storage-localStorage-24604e)

[Quick start](#getting-started) · [Features](#features) · [Architecture](#persistence-and-hooks) · [Tests](#verification)

![BoardGameShelf desktop collection with eight games, summary cards, search and filters](docs/screenshots/collection-desktop.png)

<details>
<summary>See the login and mobile experience</summary>

![BoardGameShelf login page](docs/screenshots/login-desktop.png)

<img src="docs/screenshots/collection-mobile.png" width="300" alt="Responsive BoardGameShelf collection on a phone" />

</details>

> **Demo sign-in:** use any non-empty username and password. Authentication is simulated; do not enter a real password. This app stores its collection locally and does not provide real account security.

## Getting started

Use a current Node.js version compatible with the installed Vite version (Node 22.12+ recommended) and npm.

```sh
git clone https://github.com/lucka605/board-game-shelf.git
cd board-game-shelf
npm ci
npm run dev
```

Open the local URL printed by Vite, usually http://localhost:5173. Enter any non-whitespace username and password. Please do not use a real password.

```sh
npm run build
npm run preview
```

The production output is in `dist/`. A static host must redirect unknown paths to `index.html` so direct links and refreshes work with BrowserRouter.

## Stack

Vite, React, strict TypeScript, React Router, React Hook Form, Zod, `@hookform/resolvers`, Context API, Lucide icons, and responsive CSS. Vitest, React Testing Library, user-event, jsdom, and Playwright provide automated checks. Prettier formats the source. No backend, external database, or UI component library is used.

## Features

- Simulated login, persistent session, protected routes, password visibility toggle, and logout.
- Eight existing realistic starter games seeded only when no collection exists.
- Responsive cards with category, players, duration, personal rating, availability, and borrower information.
- Combined case-insensitive title search, category, maximum duration, and player-count filters. Player count must fall inside the game's inclusive min/max range; maximum duration is inclusive.
- One reusable validated form for creation and editing, with field-specific error messages.
- Interactive star ratings, lending to a named borrower, and marking games returned.
- Native modal delete confirmation with the game's title, initial Cancel focus, focus containment, Escape cancellation, and restoration of focus.
- Loading, empty shelf, no results, missing game, invalid route, retry, success, and storage-error states.
- Keyboard focus indicators, associated labels and error descriptions, live feedback, skip navigation, mobile layouts, and reduced-motion support. Statuses include text and icons rather than relying on color alone.

## Routes

| Route        | Access    | Purpose                                               |
| ------------ | --------- | ----------------------------------------------------- |
| `/login`     | Public    | Login; authenticated visitors are sent to `/`         |
| `/`          | Protected | Collection, summaries, search, filters                |
| `/games/new` | Protected | Add a game                                            |
| `/games/:id` | Protected | Details, editing, rating, lending, deletion           |
| Other URLs   | Public    | Helpful page-not-found view linking to the collection |

Protected direct URLs redirect signed-out users to `/login`. Signed-in users can navigate directly to all protected URLs and refresh them.

## Folder structure

```text
src/
  components/     Login, layout, cards/artwork, reusable forms, route guard, dialog
  context/        AuthContext provider and shared context definition
  hooks/          useAuth, useGames, useLocalStorage
  lib/            Async persistence API, shared schemas, filtering
  pages/          Login, shelf, add game, details
  test/           API, schema, integration, and storage-hook tests
  types/          Game, Category, Lending, CreateGame
  App.tsx         Routes and providers
  App.css         Responsive application/component styles
  index.css       Tokens, base styles, reusable controls
  main.tsx        StrictMode entry point
e2e/              Real-browser workflow and responsive checks
```

## Data model

```ts
type Category = 'Strategy' | 'Family' | 'Party' | 'Co-op' | 'Abstract'
type Lending =
  { status: 'available' } | { status: 'lent'; to: string; since: string }
interface Game {
  id: string
  title: string
  players: { min: number; max: number }
  durationMinutes: number
  category: Category
  rating: 1 | 2 | 3 | 4 | 5
  lending: Lending
  createdAt: string
}
type CreateGame = Omit<Game, 'id' | 'createdAt'>
```

Shared Zod schemas validate forms, stored records, and API submissions: title 2–60 trimmed characters; integer player counts with minimum 1 and maximum at least minimum; integer duration 5–600; allowed category; rating 1–5. Lending requires a trimmed borrower name of 2–40 characters and a real ISO calendar date (`YYYY-MM-DD`) no later than the browser's local date. Created timestamps are ISO datetimes and IDs use `crypto.randomUUID()`.

## Persistence and hooks

All direct game-storage access lives in `src/lib/api.ts`. Its Promise-based `list`, `getById`, `create`, `update`, and `remove` methods can later be replaced with HTTP calls while retaining the UI interface. Updates preserve identity and creation time. Missing reads return `undefined`; missing updates/deletes reject.

`board-game-shelf-games` stores a JSON array, retaining the original project's key and seed games. A missing key seeds eight games; an empty array stays empty. Reloading does not overwrite existing games. Reads validate JSON and record shape, including duplicate IDs. Invalid data is preserved and a useful error is displayed; storage permission/quota failures also surface to users. To recover damaged data, export its raw value using browser developer tools before repairing it. Removing the key deliberately will seed the starter collection on the next API read.

`useGames` uses an external in-memory store shared across mounted consumers, deduplicates pending list requests, and reconciles successful CRUD operations. `useSyncExternalStore` handles subscriptions without calling React state setters after a hook consumer unmounts. Storage events refresh game data from other tabs. Retry buttons explicitly refresh failed loads.

`useLocalStorage<T>` safely parses and writes JSON for a stable key, supports functional updates, preserves the last successful value on write failure, exposes an error, and accepts an optional runtime type guard. JSON alone cannot prove a generic type; provide a guard when stored data needs runtime validation. `useAuth` requires its Context provider and exposes the user, token, login, logout, and persistence error.

`board-game-shelf-session` stores a validated JSON `{ user, token }` object. Logout replaces it with `null`, clearing the active session without deleting the collection. Passwords are never stored. The old starter's raw `user`/`token` entries are unused; users of that prototype sign in once with the new implementation.

## Simulated authentication

This is a demonstration, not real security. Any non-empty credentials are accepted, the token is a local random identifier, and the user can inspect or change browser storage. All demo accounts share the same collection within a browser origin. There is no server-side authorization, password verification, account isolation, encryption, or cross-device sync.

## Verification

GitHub Actions runs strict type checks, ESLint, a production build, unit/integration tests, and Chromium browser tests on pushes and pull requests. The workflow has read-only repository permissions. Browser failure artifacts are retained for troubleshooting.

The local verification completed on 21 November 2026 passed **39 unit/integration tests** and **2 browser tests**. The workflow badge above shows the current GitHub result.

```sh
npm run typecheck
npm run lint
npm run build
npm test
npm run test:e2e
```

The bare TypeScript command checks the solution entry configuration; the project-specific commands and production build actually check application, test, and configuration sources. `npm run test:watch` starts Vitest in watch mode. `npm run format` formats maintained source and documentation.

Playwright starts Vite automatically. On this Windows project it uses installed Chrome when available. Otherwise install Chromium with `npx playwright install chromium`, or set `BROWSER_PATH` to your browser executable. Screenshots are saved under the ignored `test-results/` directory. Integration tests cover login validation and persistence, route guarding, all CRUD actions, ratings, lending/returns, modal cancellation, invalid IDs, and combined filtering. API/schema tests additionally cover seeding, corrupt data, storage failures, and boundary validation. Browser tests check reload persistence, keyboard cancellation, console errors, and viewport overflow at 375px and 320px.

## Limitations and brief availability

The referenced 18-page `BoardGameShelf - Project brief (EN) (raster).pdf` was unavailable in the project and searched locations. Implementation follows the complete pasted task. Any extra PDF-only instructions, assessment criteria, examples, or exact reference layouts remain unverified.

Data is local to one browser origin; clearing browser data removes it. Concurrent writes from separate tabs use last-write-wins behavior. Auth state does not actively synchronize across already-open tabs. Custom storage migrations beyond the existing game schema are not provided. Fonts are fetched from Google Fonts when available, with system fallbacks when offline. The game artwork is decorative CSS rather than official product imagery. Browser automation was run in Chrome; Firefox, Safari, and assistive-technology combinations were not tested.

See `IMPLEMENTATION.md` for the delivery inventory and verification results.
