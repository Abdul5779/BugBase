# BugBase

BugBase is a small MERN bug tracker: an Express + MongoDB REST API and a React (Vite) dashboard for creating, viewing, editing, deleting, searching and filtering bug reports.

## Project structure

```
BugBase/
├── backend/                 Express API
│   ├── server.js            App setup, MongoDB connection, routes, error handling
│   ├── models/Bug.js        Mongoose schema (title, description, priority, status, timestamps)
│   ├── routes/bugs.js       /api/bugs CRUD routes + validation
│   ├── middleware/          errorHandler, validateObjectId, asyncHandler
│   └── .env.example         Environment variable template
└── frontend/                React + Vite dashboard (details in frontend/README.md)
    ├── src/services/        bugService.js — all API calls
    ├── src/hooks/           useBugs, useToasts, useTheme, useFocusTrap
    ├── src/pages/           Dashboard.jsx — composes the page
    ├── src/components/      Sidebar shell, toolbar, bug list, side panel, form, dialogs
    ├── src/styles/          Design tokens (light/dark) and base styles
    ├── src/utils/           filterBugs, bugStats, format
    └── .env.example         VITE_API_URL template
```

## Prerequisites

- Node.js 20 or newer, and npm
- A MongoDB database: a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, or MongoDB running locally

## 1. Configure the database

1. In Atlas, create a cluster and a database user. Under **Network Access**, allow your IP address.
2. Copy the connection string (**Connect → Drivers**).
3. Create `backend/.env` from the template:

   ```bash
   cd backend
   cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
   ```

4. Edit `backend/.env`:

   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/bugbase
   ```

`backend/.env` is git-ignored. Never commit real credentials.

## 2. Run the backend

```bash
cd backend
npm install
npm run dev      # auto-restarts with nodemon
# or
npm start        # plain node
```

You should see `Server running on port 5000` and `Connected to MongoDB`. If the second line is missing or shows an error, check `MONGO_URI` and your Atlas network access. Until the database connects, every `/api/bugs` request fails with 500 after about 10 seconds.

## 3. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

The frontend calls `http://localhost:5000` by default. To point it elsewhere, create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

Restart `npm run dev` after changing it. Vite reads env files only at startup.

Other frontend scripts: `npm run build` (production build to `dist/`), `npm run preview`, `npm run lint`.

## Features

- Sidebar views with live counts by status and priority, plus a status split bar
- Bug list where a coloured rail on each row shows priority
- **New bug**, plus view, edit, and delete with confirmation, all in a slide-in side panel
- Search by title or description (press `/`); filter by status and priority
- Light and dark themes (follows the system setting, choice remembered)
- Loading skeleton, empty, no-results, error-with-retry, and success/error notification states
- Responsive down to phone width; keyboard accessible
- Client- and server-side validation; server errors are shown in the form

## API reference

Base URL: `http://localhost:5000/api/bugs`

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| GET | `/` | — | 200: array of bugs, newest first | 500 |
| POST | `/` | `title`*, `description`*, `priority`, `status` | 201: created bug | 400 validation |
| PUT | `/:id` | any of `title`, `description`, `priority`, `status` | 200: updated bug | 400 invalid ID or validation, 404 not found |
| DELETE | `/:id` | — | 200: `{ message, bugId }` | 400 invalid ID, 404 not found |

\* required. `priority`: `Low` \| `Medium` (default) \| `High`. `status`: `Open` (default) \| `In Progress` \| `Resolved`. Title is at most 100 characters; description at most 1000.

Validation errors look like this:

```json
{ "message": "Validation error", "errors": [{ "msg": "Title is required", "path": "title" }] }
```

Unknown routes return `404 { "message": "Route not found" }`.

## Known limitations

- Search and filtering run in the browser over the full list. That is fine for an MVP, but large datasets would need server-side query parameters and pagination.
- No authentication or user accounts.
- No automated test suite yet.
