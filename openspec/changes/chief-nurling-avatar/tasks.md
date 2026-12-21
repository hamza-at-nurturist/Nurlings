# Tasks

## 1. Approval

- [ ] 1.1 Maintainer approves the proposal. Verify: explicit approval in the session.

## 2. Fix

- [ ] 2.1 `resolveBotAvatarSet` reads `rakazo` as `organic`, with its contract test updated.
  Verify: `pnpm --filter @rakazo/contracts test` passes.
- [ ] 2.2 A bot created by another bot (`spawn_bot`) for an account stored on `rakazo` is created on
  `organic`. Verify: a Postgres test in `packages/db` creates a bot for such an account and reads
  back `avatarSet = 'organic'`.
- [ ] 2.3 Add the data-only migration that moves stored `rakazo` account defaults and bot sets to
  `organic`. Verify: a Postgres test applies it to rows on `rakazo` and reads back `organic`, with
  other sets and pins untouched.
- [ ] 2.4 Fix any test that asserted a stored `rakazo` set is returned as `rakazo`. Verify: the
  affected package suites pass locally and CI is green.

## 3. After merge

- [ ] 3.1 After the next deploy, a Nurling that Chief made on the logo set draws an organic body on web and
  mobile. Verify: maintainer checks the home screen.
- [ ] 3.2 Archive the change. Verify: `openspec archive chief-nurling-avatar` succeeds.
