# BugBase

BugBase is a full-stack MERN bug tracker. It pairs an Express + MongoDB REST API with a React (Vite) dashboard where a team can log bugs, triage them by status and priority, assign owners, discuss them in comments, and see a complete change history for every report.

![BugBase dashboard, light theme](docs/screenshots/01-dashboard-light.png)

## Problem statement

Small teams and individual testers often track bugs in spreadsheets or chat threads. Priorities get lost, nobody knows who owns a problem, and the reasoning behind a fix disappears. BugBase gives them one place to:

- record a bug with enough detail to reproduce it,
- see at a glance what is open, in progress, or resolved, and what is urgent,
- discuss a bug and keep an audit trail of every change.

## Features

| Area | What it does |
|---|---|
| **Bug CRUD** | Create, view, edit, and delete bugs (delete asks for confirmation), all in a slide-in side panel. |
| **Dashboard and statistics** | Sidebar counts by status and priority, a status split bar, and the share of bugs resolved. |
| **Search and filters** | Search across title, description, assignee, component, and tags (press `/` to focus it). Filter by status and priority, with removable filter chips. |
| **Priority and status management** | Three priorities (Low, Medium, High) and three statuses (Open, In Progress, Resolved). A coloured rail on each row shows priority; status uses distinct icon shapes, so it doesn't rely on colour alone. |
| **Insights: needs attention** | Unresolved High-priority bugs first, then the oldest open bugs. Clicking an item opens the bug. |
| **Recent activity** | A live feed of who reported, changed, commented on, or deleted what. |
| **Component statistics** | Open bugs grouped by component, as a bar list. |
| **Richer bug details** | Assignee, component, tags (up to 10), steps to reproduce, and environment. The form suggests assignees and components already in use. |
| **Comments and history** | Each bug has a **Comments** tab (a thread with a reply box) and a **History** tab that lists every field change (for example *status: Open → In progress*). |
| **"Your name" setting** | There's no login, so a sidebar field sets the name shown on your comments and changes. |
| **Light/dark theme** | Follows the system setting until you choose one, then remembers your choice. The page doesn't flash the wrong theme on load. |
| **UX states** | Skeleton rows while loading, empty and no-results screens, an error screen with a retry button, and success and error notifications. |
| **Responsive and accessible** | Works down to phone width. Keyboard-friendly: focus stays inside the open panel, `Esc` closes it, and `/` focuses search. |

## Technology stack

| Layer | Technology |
|---|---|
| Database | MongoDB Atlas, through Mongoose 9 |
| Backend | Node.js, Express 5, express-validator 7, cors, dotenv; nodemon in development |
| Frontend | React 19, Vite 8; plain CSS with design tokens (no UI library) |
| Fonts | Self-hosted with `@fontsource` (Bricolage Grotesque, IBM Plex Sans), so they work offline |
| Tooling | oxlint, Git and GitHub |

## Architecture and data flow

```
 Browser (React SPA, :5173)                    Express API (:5000)                MongoDB Atlas
 ┌───────────────────────────┐   fetch JSON   ┌──────────────────────────┐   Mongoose   ┌──────────────┐
 │ Dashboard page             │ ─────────────▶ │ routes/bugs.js            │ ───────────▶ │ bugs          │
 │  ├─ hooks (useBugs, …)     │                │ routes/comments.js        │              │ comments      │
 │  ├─ services/bugService.js │ ◀───────────── │ routes/activity.js        │ ◀─────────── │ activities    │
 │  └─ components             │   JSON + codes │ middleware: validation,   │              └──────────────┘
 └───────────────────────────┘                │ ObjectId check, errors    │
         ▲ X-Actor-Name header ("Your name")   └──────────────────────────┘
```

1. Every HTTP call goes through `services/bugService.js`, which reads its base URL from `VITE_API_URL`.
2. The hooks hold the state: `useBugs` keeps the bug list, and `useBugThread` loads one bug's comments and history. Saving updates the list from the server's response instead of reloading the whole list.
3. Search and filtering run in the browser, over the list already loaded (see Known limitations).
4. On the server, express-validator checks every write, and malformed IDs are rejected with 400 before the database is queried. Each create, update, comment, and delete adds an entry to the history log. Updates record only the fields that actually changed.
5. Errors go through one central error handler. Validation and cast errors become 400, unknown routes 404, and anything else 500.

## Folder structure

```
BugBase/
├── backend/
│   ├── server.js              Express app, MongoDB connection, route mounting, error handling
│   ├── models/                Bug.js, Comment.js, Activity.js (Mongoose schemas)
│   ├── routes/                bugs.js (CRUD + validation), comments.js, activity.js
│   ├── middleware/            validateObjectId, errorHandler, asyncHandler
│   ├── utils/activity.js      History helpers: actor name, field diffs, logging
│   ├── scripts/seed.js        Optional sample data (npm run seed / seed:clear)
│   └── .env.example           Environment template (placeholders only)
├── frontend/
│   ├── index.html             Includes the script that applies the saved theme before first paint
│   └── src/
│       ├── main.jsx, App.jsx  Entry point
│       ├── pages/             Dashboard.jsx: assembles the page
│       ├── components/        Sidebar shell, toolbar, bug list and rows, side panel, form, details,
│       │                      dialogs, tabs, tag input, avatars, insights/InsightsRail
│       ├── hooks/             useBugs, useBugThread, useRecentActivity, useCurrentUser,
│       │                      useTheme, useToasts, useFocusTrap
│       ├── services/          bugService.js: every API call
│       ├── utils/             filterBugs, bugStats, format, activityText
│       └── styles/            tokens.css (light/dark design tokens), base.css
└── docs/
    ├── screenshots/           Screenshots of the running app
    └── CODE0_USAGE.md         Code0 development activity log
```

## Setup

### Prerequisites

- Node.js 20.19+ or 22.12+ (required by Vite 8), and npm
- A MongoDB Atlas cluster (the free tier is enough) or a local MongoDB server

### 1. Configure MongoDB Atlas

1. In Atlas, create a cluster and a database user.
2. Under **Network Access**, allow your IP address.
3. Click **Connect → Drivers** and copy the connection string.
4. Create `backend/.env` from the template:

   ```bash
   cd backend
   cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
   ```

5. Edit `backend/.env`:

   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/bugbase
   ```

`backend/.env` is git-ignored. Never commit real credentials.

### 2. Install and run the backend

```bash
cd backend
npm install
npm run dev      # development, auto-restarts with nodemon
# or
npm start        # plain node
```

You should see `Server running on port 5000` and `Connected to MongoDB`. If the second line is missing, check `MONGO_URI` and your Atlas network access.

**Optional sample data:**

```bash
npm run seed         # adds 15 example bugs with comments and history
npm run seed:clear   # removes all sample data
```

Sample records carry a hidden flag. Both commands touch only sample data, never bugs you created yourself.

### 3. Install and run the frontend

Leave the backend running. Open a **new terminal at the project root** (`BugBase/`), then run:

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**.

The API URL defaults to `http://localhost:5000`. To change it, create `frontend/.env` with `VITE_API_URL=...`, then restart `npm run dev`.

Other frontend scripts:

- `npm run build`: production build into `dist/`
- `npm run preview`: serves the production build
- `npm run lint`: runs oxlint

## API reference

Base URL: `http://localhost:5000/api`

### Bugs

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| GET | `/bugs` | — | 200: array of bugs, newest first | 500 |
| GET | `/bugs/:id` | — | 200: one bug | 400 invalid ID, 404 not found |
| POST | `/bugs` | `title`*, `description`*, plus any optional field | 201: created bug | 400 validation |
| PUT | `/bugs/:id` | any bug field | 200: updated bug | 400 invalid ID or validation, 404 not found |
| DELETE | `/bugs/:id` | — | 200: `{ message, bugId }`; the bug's comments are removed too | 400 invalid ID, 404 not found |

\* required.

| Field | Type | Notes |
|---|---|---|
| `title` | string | at most 100 characters |
| `description` | string | at most 1000 |
| `priority` | `Low` \| `Medium` \| `High` | default `Medium` |
| `status` | `Open` \| `In Progress` \| `Resolved` | default `Open` |
| `assignee` | string | optional, at most 60; send `""` to clear |
| `component` | string | optional, at most 50 |
| `tags` | string[] | optional, up to 10 tags of up to 30 characters each |
| `stepsToReproduce` | string | optional, at most 2000 |
| `environment` | string | optional, at most 200 |
| `commentCount` | number | read-only, maintained by the server |

### Comments

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| GET | `/bugs/:id/comments` | — | 200: comments, oldest first | 400, 404 |
| POST | `/bugs/:id/comments` | `body`* (≤2000), `author` (≤60) | 201: `{ comment, bug }`, where `bug` includes the new `commentCount` | 400 validation, 404 |

### History

| Method | Path | Success |
|---|---|---|
| GET | `/bugs/:id/activity` | 200: that bug's history, newest first |
| GET | `/activity?limit=10` | 200: recent history across all bugs (limit 1–50) |

Each entry has:

- `type`: `created`, `updated`, `commented`, or `deleted`
- `actor`, `bugTitle`, and `createdAt`
- for updates, `changes: [{ field, from, to }]`

**Who made a change:** POST, PUT, and DELETE accept an optional `X-Actor-Name` header; the frontend sends the "Your name" setting. Without it, the name is `Anonymous`.

**Errors:** validation errors look like this:

```json
{ "message": "Validation error", "errors": [{ "msg": "Title is required", "path": "title" }] }
```

Unknown routes return `404 { "message": "Route not found" }`.

## Testing

The project has **no automated test suite**; `npm test` in `backend/` is still the npm placeholder. Everything was checked manually and with scripted checks against the running app.

### Final checks (2026-12-20, MongoDB Atlas connected, 16 bugs)

None of these wrote to the database; the bug count was 16 before and after.

| Check | Result |
|---|---|
| `node --check` on all 12 backend source files | all pass |
| `npm run lint` (frontend) | no warnings or errors |
| `npm run build` (frontend) | succeeds: 263.8 kB JS (81.1 kB gzip), 37.6 kB CSS (7.9 kB gzip) |
| `GET /api/bugs`, `/api/bugs/:id`, `/api/bugs/:id/comments`, `/api/bugs/:id/activity`, `/api/activity?limit=5` | all 200 |
| `GET /api/bugs/not-an-id` | 400 |
| `GET /api/bugs/000000000000000000000000` (well-formed but unknown) | 404 |
| `POST /api/bugs` with an empty body, with priority `Urgent`, or with 11 tags | 400 for each |
| `PUT` with a malformed ID, or with a blank title | 400 for each |
| `DELETE` with a malformed ID | 400 |
| `POST` an empty comment | 400 |
| Unknown route | 404 |
| Internal fields (`__v`, the sample flag) appear in API responses | no |

### Write-path checks (2026-12-20, run only against sample bugs; sample data re-seeded afterwards)

| Check | Result |
|---|---|
| `POST /api/bugs/:id/comments` | 201; `commentCount` went from 2 to 3 |
| `PUT` changing a status | 200; history records `status: Open → In Progress` with the name from `X-Actor-Name` |
| `PUT` with identical values | adds no history entry |
| Seed script | 15 bugs, 20 comments, 47 history entries; existing user-created bugs untouched |

**Browser:** the screenshots below were taken with headless Chrome against the running app. They show the list, the filters, the create form (opened but not submitted), the bug details, comments, history, and both themes all render with live API data.

## Screenshots

| | |
|---|---|
| **Dashboard (light)** ![Dashboard light](docs/screenshots/01-dashboard-light.png) | **Dashboard (dark)** ![Dashboard dark](docs/screenshots/07-dashboard-dark.png) |
| **Filtered: High priority** ![Filtered list](docs/screenshots/03-filtered-high-priority.png) | **Create bug form** ![Create form](docs/screenshots/04-create-bug-form.png) |
| **Bug details and comments** ![Details and comments](docs/screenshots/05-bug-details-comments.png) | **Bug history** ![History](docs/screenshots/06-bug-history.png) |

<img src="docs/screenshots/02-insights-panel.png" alt="Insights panel: needs attention, recent activity, open by component" width="300">

*Insights panel: needs attention, recent activity, and open bugs by component.*

The screenshots show seeded sample data, with fictional people and bugs.

## Known limitations

- **Client-side search and filtering:** both run over the full list in the browser. Large datasets would need server-side queries and pagination.
- **No authentication:** names on comments and history are whatever the user types into "Your name".
- **Open CORS:** the API accepts requests from any origin. It should be restricted before any public deployment.
- **No comment moderation:** comments can't be edited or deleted, and history is never pruned.
- **No automated tests:** a Jest + Supertest suite for the API would be the next step.

## AI-assisted development

BugBase was built with AI coding agents inside VS Code. The work happened in two phases:

1. **Code0 through OpenRouter.** This phase produced the backend and a partial frontend. Its final report claimed every API test had passed, but a later inspection showed that couldn't have been true: no database was running yet, and the frontend wasn't wired up.
2. **Code0 powered by Claude.** This phase followed a stricter workflow. Code0 inspected the project before changing anything, asked me the design decisions, wrote a plan, and waited for my approval in the Code0 panel. Every task then closed with the command it ran and that command's output.

What I took from it:

- **Verify the agent's claims.** The most valuable step was making the agent prove its claims. Every test result in this README comes from a command that was actually run.
- **Keep the decisions.** The agent wrote most of the code, but I made the product and design calls: the table with a side panel, both themes, the sidebar, and which features to add next.
- **Keep secrets out.** I configured MongoDB Atlas myself. The agent was told never to read or overwrite `backend/.env`, and it didn't.

The detailed activity log is in **[docs/CODE0_USAGE.md](docs/CODE0_USAGE.md)**.
