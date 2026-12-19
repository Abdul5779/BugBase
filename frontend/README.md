# BugBase frontend

React + Vite dashboard for the BugBase API. Full setup instructions are in the [root README](../README.md).

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build to dist/
npm run lint      # oxlint
```

The API URL comes from `VITE_API_URL` (see `.env.example`) and defaults to `http://localhost:5000`.

## Design

The look is a "triage desk": priority is the one loud element, and everything else stays quiet.

- **Severity rail:** each row has a coloured bar on its left edge: thick red for High, amber for Medium, thin green for Low.
- **Status by shape:** a hollow ring is Open, a half-filled ring is In progress, and a filled ring with a check is Resolved.
- **Themes:** light and dark. The app follows the system setting until you pick one; the choice is saved in `localStorage` under `bugbase-theme`.
- **Fonts:** Bricolage Grotesque (headings, numbers) and IBM Plex Sans (UI), self-hosted through `@fontsource`.
- **Keyboard:** `/` focuses search, `Esc` closes the panel or dialog, and Tab stays inside open dialogs.

## Layout

```
src/
├── main.jsx                 Fonts, global styles, React root
├── App.jsx
├── pages/Dashboard.jsx      Composes the page: filters, panel state, actions
├── hooks/
│   ├── useBugs.js           Fetch + create/update/delete; updates local state from API responses
│   ├── useToasts.js         Notification queue
│   ├── useTheme.js          Light/dark toggle, persisted
│   └── useFocusTrap.js      Focus handling for the panel and dialogs
├── services/bugService.js   Every call to the backend
├── components/
│   ├── layout/              AppShell (sidebar + main, mobile menu), Sidebar (views, counts, theme)
│   ├── Toolbar.jsx          Title, search, filter chips, New bug
│   ├── StatusSplitBar.jsx   Status share across all bugs
│   ├── BugList.jsx          List, loading skeleton, empty/error states
│   ├── BugRow.jsx           One memoised row with the severity rail
│   ├── SidePanel.jsx        Slide-in panel hosting BugDetails and BugForm
│   ├── ConfirmDelete.jsx    Delete confirmation (uses Modal)
│   ├── StatusIndicator.jsx, PriorityTag.jsx, Toasts.jsx, icons.jsx
├── styles/tokens.css        Colour, type, spacing tokens (light + dark)
├── styles/base.css          Reset, buttons, form controls
└── utils/                   filterBugs, bugStats, format (relative ages)
```

Component styles sit next to their components as plain CSS files.

## Performance notes

- Search filters a deferred copy of the query (`useDeferredValue`), so typing stays smooth on long lists.
- Counts are computed in a single pass and memoised.
- Rows are memoised and share one clock that ticks once a minute for ages, so opening the panel or showing a toast doesn't re-render every row.
- Create, update and delete use the server's response directly, with no refetch afterwards.
