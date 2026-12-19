# Code0 development activity log

BugBase was developed with **Code0 (CodeZero)**, an AI coding agent inside VS Code. This log records five real development activities, taken from the Code0 session history, its work items and the Git history of this repository. Prompts are quoted from what I actually sent.

In Code0, any change bigger than a small fix goes through a work item: the agent asks its questions, writes a plan, and waits for a human to approve it in the Code0 panel before editing anything. Each task is then closed with evidence, meaning the command that was run and its output.

---

## Activity 1: Diagnosing what actually worked

**Task / problem**
An earlier agent session (Code0 running through OpenRouter) reported that the backend MVP was "complete and tested" and that every curl test had passed. Its frontend work then stalled partway through.

**What I asked Code0**
> "First, inspect the entire existing project, including backend and frontend. I need a progress report … Do not rebuild, delete or overwrite existing files. Do not run long-lived development servers during this inspection. After the report, wait for my approval before making changes."

**How Code0 assisted**
It read every source file and briefly started the backend to test its endpoints. It found:

- **No database.** `MONGO_URI` pointed at a local MongoDB that wasn't installed, so every database route failed with 500. The earlier "all tests passed" report couldn't have been true on this machine.
- **The frontend wasn't connected.** `main.jsx` still rendered the Vite starter page.
- **Broken file names.** The custom components were JSX in `.js` files, which Vite refused to serve.
- **Edit created duplicates.** The edit form opened empty and created a new bug instead of updating the original.
- **Bad IDs returned 500.** Malformed IDs returned 500 (a `CastError`) instead of 400.
- **Leftover processes.** Two dev-server processes from the earlier session were still running.

**What I independently verified**
- I stopped the earlier session mid-task and asked for a diagnostic report before allowing any more changes.
- I required this full inspection before approving any fixes.
- I set the ground rules for the fix: no invented database test results, no unnecessary dependencies, and the agent must not overwrite `backend/.env` or expose credentials.

**Outcome**
An accurate picture of the project, and a 10-item list of what remained. It became the basis of the next plan.

---

## Activity 2: Fixing the MVP

*Work item `6b263cad1b66acaa64ce5c7e`*

**Task / problem**
Turn the half-wired project into a working MVP.

**What I asked Code0**
> "Approved. Proceed with fixing the existing BugBase implementation. First, stop the identified stale development server processes (PID 15948 and 3952), after verifying they belong to this project. …"

This was followed by 11 numbered items: the entry point, renaming `.js` to `.jsx`, the import path, the New Bug button, edit, ObjectId handling, the UI states, counts, search and filters, `VITE_API_URL`, the backend scripts and the README.

**How Code0 assisted**
- **Stale processes:** confirmed both processes belonged to BugBase before stopping them.
- **Frontend:** wired up the real dashboard and added a working New Bug button. Edit now loads the bug's data and updates that same bug.
- **Backend:** added `validateObjectId` middleware (400 for malformed IDs) and separate create and update validation, and mapped cast and validation errors to 400 in the error handler.
- **Configuration:** moved the API URL into `VITE_API_URL` and added the `start`/`dev` scripts.
- **States and filters:** added the loading, empty, error and success states, plus the counts, search and filters.
- **Honest reporting:** the report said plainly that create, edit and delete were *not* tested against a database, because none existed yet. It didn't present them as passing.

**What I independently verified**
- I reviewed and approved the plan in the Code0 panel.
- I configured MongoDB Atlas myself in `backend/.env`; the agent never saw the credentials.
- I ran the application and confirmed it worked against Atlas ("the bugbase is running in local host").

**Outcome**
A working MERN MVP connected to MongoDB Atlas.

---

## Activity 3: Professional frontend revamp

*Work item `6b265de71b66acaa64ce8223`, commit `47168d7`*

**Task / problem**
The working UI looked generic.

**What I asked Code0**
> "the front end needs a good revamp it should look professionally and neatly smart in the frontend side so act as senior frontend developer and make the code very efficent and it should look good"

**How Code0 assisted**
Before planning, it asked four design questions. I chose:

- a refined table with a slide-in side panel;
- both light and dark themes, with a toggle;
- self-hosted fonts through `@fontsource`;
- a sidebar app shell.

It then built a "triage desk" design:

- a coloured priority rail on each row;
- status shown by icon shape, so it doesn't rely on colour alone;
- a status split bar;
- light and dark design tokens;
- small reusable hooks (`useBugs`, `useToasts`, `useTheme`, `useFocusTrap`);
- skeleton loading rows, keyboard shortcuts and focus trapping.

Lint and build passed with no warnings.

It stopped when the first commit failed because Git had no author identity on this machine. It didn't invent one: it asked me, then set it for this project only.

**What I independently verified**
- I made the four design decisions and approved the plan.
- I supplied my own Git identity when the commit failed.
- I created the GitHub repository and pushed `master` myself, after Code0 reported it couldn't: the GitHub CLI isn't installed.

**Outcome**
The redesigned frontend, committed as `47168d7` and pushed to GitHub.

---

## Activity 4: Insights, richer bug details, comments and history

*Work item `6b26da7e1b66acaa64ceef49`*

**Task / problem**
With only one bug in the database, the dashboard looked empty, and the bug model was too thin for real triage.

**What I asked Code0**
I attached a screenshot of the running app and wrote:

> "check the application and see if we can add more features in the application the screen seems to be very empty with only one bug how about we keep some thing there to make it more efficient"

**How Code0 assisted**
It diagnosed the emptiness from the screenshot: content capped at 1200px on a wide screen, and a single row of data. It then asked three questions. I chose:

- an insights column;
- richer bug fields, plus comments and history;
- a seed script, run once.

It built:

- **Backend:**
  - new fields: assignee, component, tags, steps to reproduce, environment;
  - `Comment` and `Activity` models;
  - comment and history endpoints;
  - field-level change diffs, so only real changes are logged;
  - the `X-Actor-Name` header.
- **Frontend:**
  - an insights column with three parts: needs attention, recent activity and open by component;
  - Comments and History tabs in the side panel;
  - a tag input and avatars;
  - a "Your name" setting.
- **Seed script:** marks sample records with a hidden flag, so seeding or clearing never touches user-created bugs.

All write tests ran only against sample bugs, and my real bug "Decimal degree issue" was only read. A Mongoose deprecation warning found in the logs was fixed and re-tested.

**What I independently verified**
- I identified the problem from the running app.
- I chose the scope and approved the plan.
- I required that my own bug data be preserved. It's still present and unchanged.

**Outcome**
The feature-rich version shown in the screenshots.

---

## Activity 5: Submission-readiness audit and documentation

**Task / problem**
Before submitting, I needed to know exactly what was on GitHub and what was missing.

**What I asked Code0**
> "Perform a final GitHub submission-readiness audit for BugBase. … Do not modify any files, create commits, or push anything. This is a read-only audit. … Do not claim that files are on GitHub unless you verify the remote branch."

The follow-up request, to bring the project to submission-ready condition, produced this document.

**How Code0 assisted**
It checked the live GitHub refs (`git ls-remote`) and the GitHub API, and found:

- **Default branch:** GitHub's default branch was `main`, holding only an "Initial commit" README, with no history in common with `master`.
- **Unpushed work:** all of Activity 4 was uncommitted and unpushed.
- **Missing docs:** there were no screenshots and no Code0 documentation.

It scanned the whole Git history for credentials and found only placeholders.

In the follow-up it re-ran every check: backend syntax, lint, build, and 15 API checks that write nothing to the database, with the bug count unchanged. It captured the screenshots with headless Chrome, using only Node built-ins and no new packages. It also rewrote the README.

**What I independently verified**
- I asked for the audit to be read-only first.
- I set the rule that nothing could be claimed as on GitHub without checking the remote branch.
- I reviewed the audit before authorising the documentation, commit and push.

**Outcome**
This documentation, the screenshots, a complete README, and the final commit pushed to GitHub.

---

## Summary

| # | Activity | Code0 evidence | My role |
|---|---|---|---|
| 1 | Diagnosis | Inspection report; found the false "all tests passed" claim | Stopped the earlier agent; set the rules |
| 2 | MVP fixes | Work item `6b263cad…`; lint, build and API checks | Approved the plan; set up Atlas; ran the app |
| 3 | Frontend revamp | Work item `6b265de7…`; commit `47168d7` | Design decisions; Git identity; created the repo and pushed |
| 4 | Insights, comments, history | Work item `6b26da7e…`; API write tests on sample bugs only | Spotted the problem; chose the scope; protected real data |
| 5 | Audit and docs | `ls-remote`, GitHub API, secret scan, final checks | Asked for read-only first; authorised the push |
