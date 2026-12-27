# Launchpad

**A calmer way to manage your internship search.** Launchpad is a full-stack MERN application that keeps opportunities, interview progress, notes, and follow-ups in one personal workspace.

Built for the Frigga Cloud Software Developer Intern assessment. The practical problem: job searches often spread across spreadsheets, bookmarks, and inboxes, making it easy to lose context or miss a follow-up.

## Features

- Create, edit, and delete applications with a confirmation before deletion.
- Track five stages: Saved, Applied, Interview, Offer, and Closed.
- Store company, role, location, job URL, application date, follow-up date, and notes.
- Search by company, role, or location; filter by stage; sort by recent activity, company, or follow-up date.
- View dashboard metrics and a chronological follow-up list with overdue indicators.
- Responsive layout, accessible labeled forms, keyboard-friendly modal, loading and empty states, and recoverable API errors.
- Persistent MongoDB storage with server-side validation and consistent JSON errors.

## Screenshots

![Launchpad desktop dashboard](docs/screenshots/dashboard.png)

![Application editor](docs/screenshots/application-editor.png)

Mobile screenshot: [responsive workspace](docs/screenshots/mobile.png).

The example companies and application statuses in demo data are fictional, not actual applications or offers.

## Technology

| Layer       | Tools                                                          |
| ----------- | -------------------------------------------------------------- |
| Frontend    | React 19, Vite, CSS, Lucide icons                              |
| API         | Node.js 22+, Express 5, Zod, Helmet                            |
| Database    | MongoDB, Mongoose                                              |
| Tests       | Node test runner, Supertest, Playwright, mongodb-memory-server |
| Development | npm workspaces, Prettier, GitHub Actions, Code0 extension      |

See [Code0 activity log](docs/CODE0_USAGE.md) for the exact status of the assessment's AI-tool requirement. Installing the extension does not count as completing the required activities.

## Quick start: self-contained demo

Prerequisites: **Node.js 22.12+**, npm, and an internet connection for installation and the initial MongoDB binary download. No MongoDB account is needed for demo mode.

```sh
npm ci
npm run demo
```

Open **http://127.0.0.1:5173**. Demo mode starts a real MongoDB process and seeds six fictional examples on an empty database. Data is stored under `.local/mongodb` (gitignored). The first run downloads MongoDB and may take longer. Stop with Ctrl+C; run only one demo process at a time.

`mongodb-memory-server` manages the development binary; it is not a mock database. The demo opts into the WiredTiger storage engine and an explicit data directory. Automated tests use a separate temporary database.

## Setup with your own MongoDB

1. Install dependencies with `npm ci`.
2. Copy `.env.example` to `.env` in the repository root.
3. Set `MONGODB_URI` to a local MongoDB database or an Atlas connection string. Keep credentials out of Git. For Atlas, configure database access and your development IP in the Atlas dashboard.
4. Run `npm run dev` and open http://127.0.0.1:5173.

Example `.env`:

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/launchpad
PORT=4000
HOST=127.0.0.1
```

Vite proxies `/api` to port 4000. If you change the API port, update `client/vite.config.js` as well. This mode starts with an empty database and never inserts demo records.

## Production build, served locally

With `.env` configured and MongoDB running:

```sh
npm run build
npm start
```

Open http://127.0.0.1:4000. Express serves the built React application and API from one origin. The API binds to loopback by default. This is a single-user assessment application; see limitations before exposing it publicly.

## Architecture

```text
React UI → fetch /api/applications → Express routes
                                       ↓
                                  Zod validation
                                       ↓
                                 Mongoose model
                                       ↓
                                    MongoDB
```

```text
client/src/             React interface and responsive styles
server/src/app.js       HTTP routes, middleware, and error handling
server/src/index.js     Database connection and server lifecycle
server/src/models/     MongoDB schema
server/src/validation.js  Strict API input validation
server/test/           Integration tests using real MongoDB
scripts/               Demo and isolated browser-test servers
tests/                 Browser workflow tests
docs/                  Walkthrough, Code0 log, and screenshots
```

State stays in React; mutations update the UI only after the API succeeds. MongoDB is the source of truth. Filters and metrics are calculated from the fetched collection, appropriate for a small personal tracker. Dates are stored as calendar strings (`YYYY-MM-DD`) so a follow-up is not shifted into another day by timezone conversion. Timestamps are database-generated.

## API

| Method | Route                   | Success                           |
| ------ | ----------------------- | --------------------------------- |
| GET    | `/api/health`           | 200 when connected, 503 otherwise |
| GET    | `/api/applications`     | 200 `{ applications: [...] }`     |
| POST   | `/api/applications`     | 201 `{ application: {...} }`      |
| PUT    | `/api/applications/:id` | 200 `{ application: {...} }`      |
| DELETE | `/api/applications/:id` | 204, no body                      |

POST and PUT accept `company` and `role` (required) plus `location`, `status`, `url`, `appliedDate`, `followUpDate`, and `notes`. PUT replaces the editable fields; omitted optional fields use their defaults. Unknown fields are rejected. URLs must use HTTP(S), dates must be real calendar dates, and text lengths are bounded.

Validation errors return 400 with `{ error, fields }`. Malformed IDs return 400, missing records return 404, oversized requests return 413, and unexpected failures return a generic 500. Stack traces and database credentials are not returned to clients.

## Testing

```sh
npm test                         # API/database integration tests
npm run build                    # Production bundle
npx playwright install chromium  # One-time browser install
npm run test:e2e                  # Browser workflow tests
npm run format                   # Format source and docs
```

Stop the dev/demo servers before browser tests: tests start their own clean API and frontend on ports 4000 and 5173. API tests automatically create an isolated MongoDB database and never use `.env` or your demo records.

Coverage includes the CRUD lifecycle and persisted values, defaults, invalid and unsafe input, malformed requests, missing records, cross-origin writes, search and filtering, reload persistence, deletion confirmation, mobile overflow, focus restoration, and API-error recovery. GitHub Actions runs the API suite, production build, and browser tests.

See [the verification record](docs/TESTING.md) for observed results and screenshot reproduction instructions.

## AI development experience

Codex assisted with the initial implementation, styling, documentation, and automated tests. Code0 is the additional tool required by the assessment. Actual Code0 use, prompts, independently verified findings, and outcomes belong in [docs/CODE0_USAGE.md](docs/CODE0_USAGE.md). Pending work is explicitly marked; no Code0-generated results are claimed without evidence.

## Known limitations

- Single personal workspace with no user authentication or tenant isolation. Do not expose it on the public internet with personal data. Add authentication, per-user record ownership, deployment-specific origin checks, TLS, and rate limiting before a multi-user deployment.
- Follow-ups are in-app reminders; no background emails or push notifications.
- All records load at once; a large dataset would need server-side pagination and search.
- Simultaneous edits use last-write-wins; no collaborative editing or audit history.
- Demo MongoDB is for local development. Use a managed or independently operated MongoDB instance with backups for durable use.
- Fonts are loaded from Google Fonts with local fallbacks; the application remains usable offline once its local services and dependencies are available.

## Demonstration and submission

Follow [the demo walkthrough](docs/DEMO.md) for a two-minute presentation and implementation discussion. Complete the four real Code0 review activities, replace pending log entries with evidence, then publish the repository as public and send its URL to the recruiter. No email is sent automatically.
