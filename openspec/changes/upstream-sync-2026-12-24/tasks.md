# Tasks

## 1. Before the merge

- [x] 1.1 `openspec validate upstream-sync-2026-12-24 --strict` passes.
- [ ] 1.2 Maintainer approves the proposal and answers the five decisions. Verify: explicit approval.

## 2. Merge

- [ ] 2.1 Merge `upstream/main` (`c51c766c3`) with a merge commit. Verify: no conflict markers, two parents.
- [ ] 2.2 `apps/exact`, `AppIconPicker`, `agent-integration.ts` and the self-hosted support prompt stay
  out. Verify: `git ls-files apps/exact` is empty; no import of them remains.
- [ ] 2.3 Catalogs merged by message, then `pnpm intl:extract` leaves them current. Verify: no fork
  string loses a translation in any of the 21 languages.
- [ ] 2.4 Lockfile regenerated. Verify: a frozen install succeeds.
- [ ] 2.5 Every row in the design's "merge cleanly but would be wrong" table is fixed. Verify: a test
  covers the branded summary prefix in the turn cache; `rg` finds no visible "Rakazo" in those files.
- [ ] 2.6 `brand:check` covers the new server and `page-kit` text. Verify: it fails on the unfixed text.
- [ ] 2.7 `first-bot.ts` keeps the brand blob and drops the ended test. Verify: `first-bot.test.ts`.
- [ ] 2.8 Labs copy comes from the shared `labCopy()` with our Board wording. Verify: Labs tests on web
  and mobile.
- [ ] 2.9 New optional keys are in the Coolify file with no default. Verify: compose-env and
  coolify-compose tests.
- [ ] 2.10 Decisions 1 to 5 are applied as answered. Verify: remote-images test; workspace app labels.

## 3. Ours still works

- [ ] 3.1 The Dec 21 avatar fix. Verify: `bot-avatar.test.ts`, `bot-avatar-balance.postgres.test.ts` and
  `bot-avatar-set.postgres.test.ts` pass unchanged.
- [ ] 3.2 Glint | Flat is the only style setting; the picker offers organic bodies only. Verify: avatar
  tests on web and mobile.
- [ ] 3.3 Board: modal, wakes, mentions, dates, files, archive, live updates, mobile screens. Verify:
  unit, Postgres and board e2e tests.
- [ ] 3.4 Self-update, release check and billing (member credit budgets included) stay off. Verify: self-update and billing tests with no
  Stripe or store settings.
- [ ] 3.5 The Artifacts page opens on "Made by bots", keeps its filters visible, and selects and deletes
  several files. Verify: Artifacts tests.

## 4. CI

- [ ] 4.1 `check` in `publish-server-image.yml` runs only in `elie222/rakazo`. Verify:
  `publish-workflow.test.ts` and `ci-fork-guards.test.ts`.
- [ ] 4.2 Lint uses `--compare-base` and the brand guard still runs. Verify: both workflow files.
- [ ] 4.3 New duplicate and latest-counter checks pass on our board code. Verify: `pnpm lint`,
  `pnpm checks`; fix our code before growing a baseline.

## 5. Verify

- [ ] 5.1 `tsc` passes in every package and app.
- [ ] 5.2 Lint, checks and unit tests pass, except tests that also fail on upstream `main` here.
- [ ] 5.3 All migrations apply to an empty Postgres and to one already migrated to `main` with rows in
  `routines`, `user` and `threads`. Verify: the four data changes read back as described.
- [ ] 5.4 `pnpm brand:check` and `pnpm brand:check --built` pass.
- [ ] 5.5 The app image builds, including the native add-on check. Verify: CI image build.
- [ ] 5.6 PR open and CI green on the head commit.

## 6. After merge

- [ ] 6.1 Before the first deploy: database and data volume backup. Verify: maintainer confirms.
- [ ] 6.2 Archive this change in a separate `chore/` PR.
