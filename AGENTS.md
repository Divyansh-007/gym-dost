# Gym tracker contributor instructions

Read the [product design](docs/superpowers/specs/2026-12-02-gym-tracker-design.md) and [implementation plan](docs/superpowers/plans/2026-12-02-gym-tracker.md) before changing product behavior.

- Keep the mobile workout entry flow usable offline after initial sign-in. Persist a set and its pending upload together before displaying it as saved.
- Scope on-device storage and server reads and writes to the authenticated user. Use a stable record ID and server revision for sync. Preserve unsynced changes across a retry, expired session, or conflict.
- Use synthetic users and workout records in tests, demos, and screenshots. Keep credentials and personal data out of files committed to the public repository.
- Add focused tests for changed calculations, account isolation, or sync behavior. Run the documented test commands before marking a stage complete. Include manual verification details where automated tests stop.
- Update [CODEX_EVIDENCE.md](CODEX_EVIDENCE.md) as work is completed. Record the model and reasoning effort as displayed if known, the capability used, the result, and a verifiable link. Mark an unverified result as pending.
- Keep commits focused so a judge can trace a change back to the Codex stage that produced it.
