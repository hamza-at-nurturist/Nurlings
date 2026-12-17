# Tasks

## 1. Before the merge

- [x] 1.1 Write this change and validate it with `openspec validate upstream-sync-2026-12-17 --strict`.
- [x] 1.2 Maintainer approves the proposal and answers the four decisions: label "Board",
  Board first after Chats, update button code taken with self-update off, archive PR covers
  `upstream-sync-2026-11-27`, `upstream-sync-2026-12-05` and this change.

## 2. Merge

- [ ] 2.1 Merge `upstream/main` (`50c5b36a5`) with a merge commit; no conflict markers remain.
- [ ] 2.2 `apps/exact` and `release-exact.yml` stay deleted, with every workspace, lint and CI reference.
- [ ] 2.3 Skipped items match the proposal: `apps/www` as on `main` plus the two fixes, Watch
  unwired, no Tailscale, no snap or winget, upstream avatar pack chooser and style previews not shown.
- [ ] 2.4 Lockfile regenerated; installs frozen.
- [ ] 2.5 `pnpm intl:extract` leaves catalogs current; fork strings keep their translations,
  including in the four new locales.
- [ ] 2.6 New user-facing "Rakazo" copy (Point and Ask, widgets, voice and calls, meetings,
  messaging, changelog cards, emails, workspace apps) is rebranded through `@nurlings/brand`.
- [ ] 2.7 New env keys are in `deploy/coolify/docker-compose.yml`; the compose-env test passes.
- [ ] 2.8 Self-update stays off: the admin update button shows it is switched off, and no compose
  file or installer copy of ours enables the updater.
- [ ] 2.9 Billing stays off: onboarding credit choice, starter credits, seat runner and checkout do
  nothing without Stripe settings.
- [ ] 2.10 Glint | Flat and Messaging settings work on the new settings and messaging screens
  (web and mobile); link codes still work.

## 3. Board

- [ ] 3.1 The rail shows Board at `/app/board` with our `BoardView`, placed and labelled as decided;
  Mail, Calendar and CRM are opt-in Labs.
- [ ] 3.2 Mobile workspace menu opens `/nurlings/board`; nothing links to `/board`.
- [ ] 3.3 Web `BoardView` and the mobile board follow the shared space-change signal; the removed
  board stream is not brought back.
- [ ] 3.4 Mentions, owner choices and wakes respect per-bot access.
- [ ] 3.5 Two-pane modal, start/due wakes with heads-up and overdue, mentions, attachments, and
  archive/restore keep working (unit and Postgres tests).

## 4. CI

- [ ] 4.1 New upstream-only workflows (nightly image publish, weekly disposable domains) and the
  review bot run only in `elie222/rakazo`; `publish-nurlings-images.yml` and the Depot guards hold.
- [ ] 4.2 `pr-metadata.yml` passes on our PR text.

## 5. Verify

- [ ] 5.1 `tsc` passes in every package and app.
- [ ] 5.2 `pnpm exec biome check .` passes.
- [ ] 5.3 `pnpm exec vitest run` passes, except tests that also fail on upstream `main` here.
- [ ] 5.4 All migrations apply to an empty Postgres and to one already migrated to `main`.
- [ ] 5.5 `pnpm brand:check` and `pnpm brand:check --built` pass.
- [ ] 5.6 Open the PR; CI is green on the head commit (Dependency review and CodeQL noted if red).

## 6. After merge

- [ ] 6.1 Archive this change and the Nov 27 and Dec 5 sync changes in a separate
  `chore/archive-openspec-changes` PR.
