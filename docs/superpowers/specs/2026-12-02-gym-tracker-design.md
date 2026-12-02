# Gym tracker PWA design

## Intent

Help people who lift independently log what they did during a gym session, review ups and downs over time, and decide what to aim for in their next week of training. The first version succeeds if someone can record a session on their phone and return the following week to see their previous sets and their target.

## Reference and challenge submission

[openGym](https://github.com/DuarteSantos8/openGym) is a reference for putting previous sets at hand during a workout and keeping logging usable offline. This project's design centers on a manual weekly target and a chart that leads back to the individual logged sets. Write the implementation and visual design independently.

The [challenge submission form](https://docs.google.com/forms/d/e/1FAIpQLScmhNGybHj5MBDIqfYy_u_bZWBR7xec9_VbiInaSVbRYESVjg/viewform) calls for a public GitHub repository with history, `AGENTS.md`, and tests, a Codex Evidence Pack link, and a live URL or runnable release with setup instructions. Package a runnable release with clear setup instructions. Maintain the Evidence Pack as the work proceeds so each of the eight stages can be verified. Use synthetic workouts for public examples.

## Platform and storage

- **Installable PWA with accounts (selected).** A phone-friendly web app gives the user a home-screen entry point on supported devices and restores account history after sign-in on another device or after local storage is cleared.
- **Installable PWA with on-device storage only (considered).** This would remove signup from the initial experience. It cannot restore history after browser data is cleared.
- **Native mobile app (considered).** A native app would support deeper device integration, with a dedicated distribution path. The first version needs the phone's browser and home screen.

## Accounts and sync

- Use email and password for sign-up, sign-in, and password reset. Use a backend authentication service that manages credentials. Require an online sign-in on a new device before opening the workout log.
- Store exercises, workouts, sets, weekly targets, and milestones under the authenticated account. Enforce ownership for reads and writes on the server. Once signed in and initialized online, the user can log, edit, set targets, and view downloaded history offline. Save changes immediately on the device, queue them for upload on reconnect, and show when changes are saved locally, synced, or need attention. Clearing browser data before changes sync can still lose those changes.
- Use stable record IDs and idempotent sync so retries do not create duplicate sets or workouts. Sync edits from the same record against its last known server revision. If two devices change the same record, retain the pending change and let the user choose which version to keep. Changes to separate records sync independently.
- Hide account data on sign-out and keep any unsynced changes scoped to the original user. Warn before sign-out when changes are pending and make them available again after the same account signs in. Never show one account's cached workouts to another account through the app.

## Workout flow

1. Start a workout dated today or select a past date. Add an exercise by selecting a previously used name or typing a new one.
2. For each working set, log completed reps and weight in kilograms. Start the workout with convenient access to the last recorded sets for each exercise. Save each set immediately so a reload or closure leaves the current workout intact.
3. Finish the workout. Show completed workouts newest first in the timeline. Each workout opens to its exercises and individual sets. Allow corrections to a saved workout and recalculate any affected trend and goal progress.

## Progress and weekly follow-up

- Choose an exercise and switch the chart between heaviest completed set and total volume. For each completed session, volume is the sum of weight multiplied by reps for that exercise. An exercise session is one chart point. Space dates by elapsed time and leave missed weeks without a point. Tapping a point shows its value, change from the previous recorded session, and the underlying sets.
- Let the user set a dated target for an exercise with weight, reps, and number of sets. Show it alongside the most recent sets on the next workout and label earlier targets by their date. Users choose and edit targets. For the first version, flag an overdue target and let the user set a new date. Compare a target with completed sessions for the target exercise during the local Monday-to-Sunday week containing the chosen date. Achieving it means completing at least the specified number of sets, each at or above the requested weight and reps in the same session.
- Let the user optionally set a longer-term milestone of reps at a given weight for an exercise. Show the most recent exercise session and mark the milestone achieved when a recorded set reaches both values. Keep the weekly target visible on the workout screen even when there is no milestone.

## First-release boundaries

The first release tracks resistance exercises entered as weight and reps. It has no notification reminders, generated training advice, or social functions. Sample data belongs in the mockup. A new account starts empty.

## Builder decisions and acceptance

Choose the frontend stack, authentication and storage providers, layout details, and delivery method for a local or preview build. The design does not require public hosting. Verify at a phone-sized viewport that a workout survives reload, a saved correction changes the timeline and chart, a selected chart point surfaces the corresponding sets, and weekly and longer-term goals update based on actual logged sets. Verify sign-up and password reset, account restore in a fresh browser profile, access isolation between two accounts, offline logging and reconnection without duplicates, same-record conflicts, and installation in a supported browser.
