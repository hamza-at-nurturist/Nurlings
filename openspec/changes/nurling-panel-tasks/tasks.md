# Tasks

- [ ] Add `panelTasks` to `packages/core/src/nurlings-board/` with unit tests. Verify: tests cover
  each group, Needs you winning over status, review and blocked, the one-week Done cutoff, and
  closed and archived tickets left out.
- [ ] Add `PanelTasks` in `apps/web/src/components/board/PanelTasks/` (field, groups, rows, folded
  Done, Approve, lazy ticket window). Verify: component tests for create with this Nurling as owner,
  text kept on failure, approve, opening a ticket, five-row cap, empty state, and nothing rendered
  or fetched with the Board off.
- [ ] Mount it in `bot-panel.tsx` between Computer and Routines. Verify: `git diff --stat` shows only
  an import and one element in that file.
- [ ] Let `BoardView` start filtered from the `bot` URL parameter. Verify: component test; an unknown
  id shows everyone.
- [ ] Extract messages and fill the locales. Verify: catalogs gain only the proposal's new copy;
  `pnpm brand:check` passes.
- [ ] Add a web e2e that opens a Nurling's panel with tickets in each group, adds a task and opens
  one. Verify: runs in CI; its screenshot goes in the PR.
- [ ] Check in a browser at narrow, resized and expanded panel widths, dark and light. Verify:
  screenshots; no overflow, keyboard focus reaches every control.
- [ ] Run web and core typecheck, lint, unit tests and the ratchet checks. Verify: all pass.
