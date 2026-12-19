# BugBase frontend

React + Vite dashboard for the BugBase API. Full setup instructions are in the [root README](../README.md).

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build to dist/
npm run lint      # oxlint
```

The API URL comes from `VITE_API_URL` (see `.env.example`) and defaults to `http://localhost:5000`.

Layout:

- `src/services/bugService.js`: every call to the backend
- `src/pages/Dashboard.jsx`: page state: loading, errors, modals, filters, toasts
- `src/components/`: presentational pieces (stats, filters, table, form, details, delete confirmation)
- `src/utils/filterBugs.js`: search and filter logic
