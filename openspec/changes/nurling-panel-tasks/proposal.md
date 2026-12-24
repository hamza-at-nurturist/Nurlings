# Proposal

## Why

The Board shows every Nurling's tickets, but it is a separate page. While chatting with a Nurling
there is no way to see what it is working on, what it finished, or what is waiting on you, or to
answer or approve it, without leaving the chat.

## What Changes

A Nurling's side panel gets **Tasks**, a view of the Board's own tickets for that Nurling. It is not
a second task system: every status, comment and file is the Board's.

- **Section in the panel**, between Computer and Routines: an add field, then _Needs you_ and
  _Working_. Its heading opens the full list.
- **Full list, inside the panel**, with every group:

  | Group                           | Tickets                                       |
  | ------------------------------- | --------------------------------------------- |
  | Needs you                       | In review, Blocked, or waiting on your answer |
  | Working                         | In progress                                   |
  | Up next                         | To do, with its start or due date             |
  | Resolved (folded, with a count) | Done, Won't do, Closed                        |

  Archived tickets stay on the Board only.
- **A row** shows a status mark, the title, its Board status and the latest comment in one line, and
  its age. A ticket in review has Approve on the row.
- **Task view, inside the panel**, so the chat stays visible: back, previous and next, Approve,
  title and description, files, activity, and the reply box. A button opens the full ticket window.
- **Add a task:** Enter creates a ticket owned by this Nurling, which starts on it.
- Tasks is absent when the Board app is off in Labs.

## Out of scope

- Nurlings turning chat requests into tasks: the separate change `nurlings-organize-requests`.
- A checklist of steps on a task. Nothing stores steps today; it gets its own change.
- The group chat panel, and mobile, where the Board is already native.
- Merging **Open work**, the Nurling's own private checklist, into Tasks.

## Impact

- **Upstream mergeability:** new code lives in fork-owned folders
  (`apps/web/src/components/board/PanelTasks/`, `packages/core/src/nurlings-board/`). The only
  upstream edit is an import and one JSX line in `pages/shell/bots/bot-panel.tsx`.
- **No backend change:** no contract, database, migration or API change.
- **New copy**, each needed because it names a group or control with no other label: "Tasks",
  "Add a task", "Working", "Up next", "Resolved", "Previous task", "Next task", "Open full ticket".
  The last three are accessible names of icon buttons. "Needs you", "Approve", "Back" and the status
  names exist already.
- Nothing contacts Rakazo-owned infrastructure. No new dependency.
