# Tasks

## 1. Before the merge

- [x] 1.1 Write this change and validate it with `openspec validate upstream-sync-2026-12-05 --strict`.
- [x] 1.2 Maintainer approves the proposal.

## 2. Merge

- [x] 2.1 Merge `upstream/main` (`2bea28f1b`) with a merge commit; no conflict markers remain.
- [x] 2.2 `apps/exact` and `release-exact.yml` are removed, with every workspace, lint and CI reference.
- [x] 2.3 Skipped items match the proposal: `apps/www` as on `main`, Watch unwired, no Tailscale
  service or env keys, `release-desktop.yml` ours, no snap config, upstream avatar style options not
  shown.
- [x] 2.4 Lockfile regenerated; installs frozen.
- [x] 2.5 `pnpm intl:extract` leaves catalogs current; fork strings keep their translations.
- [x] 2.6 New user-facing "Rakazo" copy is rebranded through `@nurlings/brand`.
- [x] 2.7 New env keys are in `deploy/coolify/docker-compose.yml`; the compose-env test passes.
- [ ] 2.8 `publish-cli.yml` runs only in `elie222/rakazo`; `pr-metadata.yml` passes on our PR text.
- [x] 2.9 Glint | Flat, Messaging and the board toggle use the new settings patterns on web and mobile.

## 3. Board archive and restore

- [x] 3.1 Archived tickets are excluded from the default ticket list, so column counts and the
  Nurling filter skip them (web and mobile).
- [x] 3.2 Start, heads-up and overdue reminders skip archived tickets; restore does not replay
  passed reminders.
- [x] 3.3 Comments and mentions on an archived ticket wake no one.
- [x] 3.4 Web: Archive in a card's menu and beside Delete in the ticket window, an Archived toggle
  in the board header, Restore on an archived ticket.
- [x] 3.5 Mobile: Archive in the card long-press menu and on the ticket screen beside Delete, an
  Archived chip beside Closed (the board's menu row), Restore.
- [x] 3.6 Unit and Postgres tests for each rule above.

## 4. Verify

- [ ] 4.1 `tsc` passes in every package and app.
- [ ] 4.2 `pnpm exec biome check .` passes.
- [ ] 4.3 `pnpm exec vitest run` passes, except tests that also fail on upstream `main` in this sandbox.
- [x] 4.4 All migrations apply to an empty Postgres.
- [ ] 4.5 `pnpm brand:check` and `pnpm brand:check --built` pass.
- [ ] 4.6 Open the PR; CI is green on the head commit (Dependency review and CodeQL noted if red).

## 5. After merge

- [ ] 5.1 Archive this change (and the Nov 27 one) in a separate `chore/` PR.
