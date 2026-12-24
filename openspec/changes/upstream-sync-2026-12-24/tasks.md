# Tasks

## 1. Before the merge

- [x] 1.1 `openspec validate upstream-sync-2026-12-24 --strict` passes.
- [x] 1.2 Maintainer approves the proposal and answers the five decisions. Verify: explicit approval.

## 2. Merge

- [x] 2.1 Merge `upstream/main` (`c51c766c3`) with a merge commit. Verify: no conflict markers, two parents.
- [x] 2.2 `apps/exact`, `AppIconPicker`, `agent-integration.ts` and the self-hosted support prompt stay
  out. Verify: `git ls-files apps/exact` is empty; no import of them remains.
- [x] 2.3 Catalogs merged by message, then `pnpm intl:extract` leaves them current. Verify: no fork
  string loses a translation in any of the 21 languages.
- [x] 2.4 Lockfile regenerated. Verify: a frozen install succeeds.
- [x] 2.5 Every row in the design's "merge cleanly but would be wrong" table is fixed. Verify: a test
  covers the branded summary prefix in the turn cache; `rg` finds no visible "Rakazo" in those files.
- [x] 2.6 `brand:check` covers the new server text; the `page-kit` test expects the fork name. Verify:
  `brand:check`, `records.test.tsx`.
- [x] 2.7 `first-bot.ts` keeps the brand blob and drops the ended test. Verify: `first-bot.test.ts`.
- [x] 2.8 Labs copy comes from the shared `labCopy()` with our Board wording. Verify: Labs tests on web
  and mobile.
- [x] 2.9 New optional keys are in the Coolify file with no default. Verify: compose-env and
  coolify-compose tests.
- [x] 2.10 Decisions 1 to 5 are applied as answered. Verify: workspace app labels.

## 3. Ours still works

- [x] 3.1 The Dec 21 avatar fix. Verify: `bot-avatar.test.ts`, `bot-avatar-balance.postgres.test.ts` and
  `bot-avatar-set.postgres.test.ts` pass unchanged.
- [x] 3.2 Glint | Flat is the only style setting; the picker offers organic bodies only. Verify: avatar
  tests on web and mobile.
- [x] 3.3 Board: modal, wakes, mentions, dates, files, archive, live updates, mobile screens. Verify:
  unit and Postgres tests; board e2e in CI.
- [x] 3.4 Self-update, release check and billing (member credit budgets included) stay off. Verify: self-update and billing tests with no
  Stripe or store settings.
- [x] 3.5 The Artifacts page opens on "Made by bots", keeps its filters visible, and selects and deletes
  several files. Verify: Artifacts tests.

## 4. CI

- [x] 4.1 `check` in `publish-server-image.yml` runs only in `elie222/rakazo`. Verify:
  `publish-workflow.test.ts` and `ci-fork-guards.test.ts`.
- [x] 4.2 Lint uses `--compare-base` and the brand guard still runs. Verify: both workflow files.
- [x] 4.3 New duplicate and latest-counter checks pass on our board code. Verify: `pnpm lint`,
  `pnpm checks`; fix our code before growing a baseline.

## 5. Verify

- [x] 5.1 `tsc` passes in every package and app.
- [x] 5.2 Lint, checks and unit tests pass, except tests that also fail on upstream `main` here.
- [x] 5.3 All migrations apply to an empty Postgres and to one migrated to `main` with users, bots and
  tickets; saved avatar sets and the sound change read back. The routine pause was not exercised.
- [x] 5.4 `pnpm brand:check` and `pnpm brand:check --built` pass.
- [ ] 5.5 The app image builds, including the native add-on check. Verify: CI image build.
- [ ] 5.6 PR open and CI green on the head commit.

## 6. After merge

- [ ] 6.1 Before the first deploy: database and data volume backup. Verify: maintainer confirms.
- [ ] 6.2 Archive this change in a separate `chore/` PR.
