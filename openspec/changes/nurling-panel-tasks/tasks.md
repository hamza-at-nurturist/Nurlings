# Tasks

- [ ] Add `panelTasks` to `packages/core/src/nurlings-board/` with unit tests. Verify: tests cover all
  seven statuses, a waiting ticket winning over In progress and To do, a finished ticket never under
  Needs you, and the order inside a group.
- [ ] Move `TicketModal`'s loading and saving logic into a shared hook. Verify: its existing tests
  pass unchanged.
- [ ] Add the panel section in `apps/web/src/components/board/PanelTasks/`. Verify: component tests
  for create with this Nurling as owner, text kept on failure, Approve, the five-row cap, no tickets,
  and nothing rendered or fetched with the Board off.
- [ ] Add the full list and the task view as a layer over the panel. Verify: component tests for
  opening, previous and next, reply, Back and Escape going one step back, reset on switching
  Nurling, and opening the full ticket window.
- [ ] Mount it in `bot-panel.tsx` between Computer and Routines. Verify: the diff of that file is an
  import and one element.
- [ ] Extract messages and fill the locales. Verify: catalogs gain only the proposal's new copy;
  `pnpm brand:check` passes.
- [ ] Add a web e2e that opens a Nurling's panel with tickets in each group, adds a task, opens one
  and replies. Verify: runs in CI; its screenshots go in the PR.
- [ ] Check in a browser at narrow, resized and expanded panel widths, dark and light. Verify:
  screenshots; no overflow, and keyboard focus reaches every control and stays in the layer.
- [ ] Run web and core typecheck, lint, unit tests and the ratchet checks. Verify: all pass.
