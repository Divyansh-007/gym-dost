# Gym Tracker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task by task. Checklist items track implementation.

**Goal.** Ship an installable gym tracker that restores workout history from an account and makes weekly follow-up part of set logging.

**Architecture.** Deliver a portable PWA through a static build and use Supabase for email/password accounts and per-user PostgreSQL records. Keep an IndexedDB mirror and upload queue together so offline writes are recoverable. Package a runnable release with local Supabase setup for the challenge.

**Tech stack.** Node 22, Vite, browser ES modules, IndexedDB, Supabase Auth and PostgreSQL, Node test runner, Playwright, GitHub Actions.

**Spec.** [Approved design and challenge addendum](../specs/2026-12-02-gym-tracker-design.md).

## Global constraints

- Measurements use kilograms. Dates use calendar days, and weekly targets use the local Monday-to-Sunday week.
- Ask for online sign-in on a new device. After initialization, logging, goals, and access to downloaded history must work offline.
- Protect account ownership on the server and keep credentials and personal data out of published artifacts. Use original code and visuals, with [openGym](https://github.com/DuarteSantos8/openGym) credited as a product reference.
- Provide public Git history, `AGENTS.md`, runnable setup, tests, and an eight-stage `CODEX_EVIDENCE.md` for the [challenge](https://www.geeksforgeeks.org/build-with-codex-access-code).

## Review focus

- Disconnect after the server commits but before the client receives an acknowledgement. A retry must return the original outcome.
- Sign out or switch users with queued changes. Only the original user should see or upload them.
- Edit the same set from two devices. Preserve the local version and show the current server version.
- Resume a draft after a browser reload while offline. All saved sets should still be present.
- Miss a week or correct a qualifying session. The chart and target status should reflect the revised history.

## Task 1 — Workout data and progress calculations

**Files.** `src/workouts.js`, `tests/workouts.test.js`, `package.json`.

**Interfaces.** `validateSet({kg,reps})` returns the normalized set or throws. `exerciseTrend(workouts,sets,exerciseId,metric)` returns sorted `{workoutId,date,value,sets}` points. `targetStatus(target,workouts,sets,today)` returns `upcoming`, `active`, `achieved`, or `overdue`. `milestoneStatus(milestone,workouts,sets)` returns a qualifying set or `null`.

- [ ] Add failing tests. A workout of `[8,8,7]` at `45` kg has volume `1035` and heaviest set `45`. Blank and negative weight and zero or fractional reps are rejected. A draft and a missed week produce no points. A target of `45 × 8 × 3` is not reached by two qualifying sets in one session and one in another. Correcting the only matching workout changes target and milestone status. A Sunday and its following Monday fall in different target weeks.
- [ ] Run `node --test tests/workouts.test.js` and confirm failure before implementation.
- [ ] Implement the interfaces and add `npm test` to run the Node test suite.
- [ ] Rerun the tests, record the result, and commit as `feat: calculate workout progress and goal status`.

## Task 2 — Account ownership and offline synchronization

**Files.** `src/auth.js`, `src/local-store.js`, `src/sync.js`, `supabase/config.toml`, `supabase/migrations/*`, `tests/sync.test.js`, `tests/account-isolation.test.js`.

**Interfaces.** Every synced mutation is `{operationId,kind,id,baseRevision,data}`. `saveChange(userId,mutation)` writes the record and queue entry in one IndexedDB transaction. `push_change` derives ownership from the authenticated session and returns `{status,record}`. `syncAccount(userId)` applies remote revisions and drains that account's queue without removing rejected or conflicting edits.

- [ ] Add failing tests for lost acknowledgements, operator retries with the same ID, competing updates with the same revision, independent updates to different sets, and a user trying to read or modify another user's records. Include a signed-out queue test and a clean-client restore test against local Supabase.
- [ ] Run `node --test tests/sync.test.js` and the local Supabase integration suite and confirm the relevant cases fail.
- [ ] Add ownership policies for exercises, workouts, sets, and goals. Use atomic revision checks and an operation receipt keyed by owner and operation ID. Validate owner-scoped parent references on writes. Keep authoritative validation and mutation rules on the server.
- [ ] Connect configured Supabase email/password sign-up, sign-in, password recovery, and fresh-session restore. Cache data by account and preserve that account's queue during sign-out or expired auth. Never use a privileged server key in browser code.
- [ ] Verify the account, sync, and isolation tests, document local auth test configuration, and commit as `feat: make workout history recoverable by account`.

## Task 3 — Phone workout flow and installation

**Files.** `index.html`, `src/app.js`, `src/styles.css`, `src/progress-chart.js`, `public/manifest.webmanifest`, `public/sw.js`, `public/icons/*`, `tests/workout-flow.spec.js`.

**Interfaces.** The UI consumes task 1 selectors and task 2 account storage. The service worker caches public application assets so the workout flow opens offline after a successful online load. Auth and sync responses bypass the app-shell cache.

- [ ] Add user-flow tests in a phone viewport. Sign in, create a workout, save a set offline, reload and finish, reconnect, then restore it in a fresh profile. Pick the chart point for a saved session and verify its sets. Show the previous workout and a dated target when logging the next workout. Verify a correction changes both the chart and target status. Verify two same-record edits surface a choice in the UI.
- [ ] Run `npx playwright test` and confirm the missing flows fail before implementation.
- [ ] Implement workout drafts and editing, prior sets, timeline, charts, weekly target and longer-term goal controls, and sync status. Keep logging controls reachable with one hand, and make chart points reachable with the keyboard.
- [ ] Add real manifest icons, a scoped app-shell service worker, and cache versioning. Verify the app installs where supported and still opens after a reload while offline.
- [ ] Verify `npm run build`, the browser suite, and direct phone-size smoke checks. Commit as `feat: deliver the mobile workout flow and offline app shell`.

## Task 4 — Review, document, ship, and automate

**Files.** `README.md`, `CODEX_EVIDENCE.md`, `.github/workflows/ci.yml`, `.github/workflows/release.yml`, `docs/evidence/`.

- [ ] Obtain a Codex code review focused on ownership, concurrent sync, offline data loss, and accessible controls. Fix actionable findings, rerun affected tests, and link the reviewed diff.
- [ ] Document clean setup using a fresh checkout and local Supabase, then verify those steps. Document the hosted configuration for anyone who deploys it. Include synthetic demo data or screenshots where they help a judge exercise the flow.
- [ ] Add GitHub Actions for unit, account, and browser tests on pushes and pull requests. Add a version-tag release workflow that packages runnable source with setup instructions. Validate the workflow and record an actual successful run when a remote is available.
- [ ] Create a verified versioned release or live URL and link the applied commit, tests, and review evidence. Check all eight entries in `CODEX_EVIDENCE.md`, including model and effort values actually recorded. Verify the public repository, evidence file URL, and runnable release links before handing over submission details.

Implementation references include [Supabase password auth](https://supabase.com/docs/guides/auth/passwords) and [PostgreSQL row-level security on Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security).
