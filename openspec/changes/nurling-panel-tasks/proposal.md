# Proposal

## Why

The Board shows every Nurling's tickets, but it is a separate page. While chatting with a Nurling
there is no way to see what it is working on, what it finished, or what is waiting on you, or to
hand it a task, without leaving the chat.

## What Changes

A Nurling's side panel gets a **Tasks** section between Computer and Routines. It is a compact view
of the Board's own tickets for that Nurling, not a second task system.

- **Add a task:** a one-line field. Enter creates a ticket owned by this Nurling, which starts on it.
- **Groups, in this order, each hidden when empty:**
  - *Needs you*: a ticket the Nurling is waiting on you for, in review, or blocked.
  - *Working*: Doing.
  - *Up next*: To do, with its start or due date.
  - *Done*: finished in the last week, folded with a count.
- **A row** shows a status mark, the title, one line of context (working, latest comment or date)
  and its age. A ticket in review has an Approve button on the row.
- **Opening a row** opens the existing ticket window over the chat.
- **Show all** opens the Board filtered to this Nurling, using a new `bot` parameter in its URL.
- With no tickets the section is only its heading and the field.
- The section is absent when the Board app is off in Labs.

## Out of scope

- The group chat panel, and mobile (the board is already native there).
- Suggested tasks and a Scheduled tab. Nurlings do not suggest tickets today, and scheduled work
  already has Routines just below. A future start date shows under Up next.
- Merging **Open work** into Tasks. Open work is the Nurling's own private checklist. It stays where
  it is, below.

## Impact

- **Upstream mergeability:** new code lives in fork-owned folders
  (`apps/web/src/components/board/PanelTasks/`, `packages/core/src/nurlings-board/`). The only
  upstream edit is an import and one JSX line in `pages/shell/bots/bot-panel.tsx`.
- **No backend change:** no contract, database, migration or API change. It uses `tickets.list` with
  `assigneeBotId`, `tickets.create` and `tickets.approve`, and the shell's existing `board` refresh.
- **New copy**, each needed because it names a group or control that has no other label: "Tasks",
  "Add a task", "Working", "Up next", "Show all". "Needs you", "Done" and "Approve" exist already.
- Nothing contacts Rakazo-owned infrastructure. No new dependency.
