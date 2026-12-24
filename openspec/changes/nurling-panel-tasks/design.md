# Design

## Where it sits

Panel order becomes: avatar and name, Computer, **Tasks**, Routines, Pages, Open work, Settings.
"What is it doing for me now" is asked more often than "what runs on a schedule". The section shows
at most five rows per group, so Routines stays within reach.

## Overrides without conflicts

Whole-file overrides of upstream files (a build alias swapping `bot-panel.tsx` for a fork copy) were
rejected. Git would report no conflict, but upstream's fixes to that file would silently stop
reaching us.

Instead we use the pattern the fork already has for `BotPanelExpand` and `BoardView`: a
self-contained component plus one line at the mount point. It takes only the bot and the panel's
`onClose`, and reads the rest itself.

## List and task view without touching the panel's router

Routines and Pages are values of an upstream `view` union, spread over the panel, the shell route and
the stored panel state. Adding ours there would mean edits in several busy files. `PanelTasks`
instead keeps its own state (section, list, or one ticket) and draws the list and the task as a layer
that covers the panel. Back and Escape go one step back: task, list, panel. Escape is handled the way
`BotPanelExpand` does it, before the panel's own handler, and is left to a window or menu open on top.
The rest of the panel is inert under the
layer. Switching to another Nurling resets it.

The trade-off: a reload returns to the panel, not to the open task.

## Data

- One `tickets.list` query with `assigneeBotId` and the `board` scope, which leaves out archived
  tickets. The shell already invalidates it on a `board` change. `workingBotId` marks an active run.
- Grouping is a pure function, `panelTasks(tickets)`, in `packages/core/src/nurlings-board`, so mobile
  can reuse it. A ticket is in exactly one group. A finished ticket is always Resolved; otherwise
  Needs you wins over status. Previous and next follow the order on screen.
- Creating uses `quickAddTicket` with this Nurling as the owner. A failed create keeps the text.
- The Board gate reads `useWorkspaceApps()`; nothing is requested while the Board is off.

## Task view

It reuses the ticket window's parts (`TicketPane` in its narrow form, `ActivityFeed`, `ReplyBox`,
`useTicketActivity`). `TicketModal` holds its loading and saving logic inline, so that moves into a
hook both use; the window must look and behave the same afterwards. The view is loaded lazily, so the
chat bundle does not grow.

Resolving is Approve for a ticket in review, and the status menu otherwise. There is no separate
Resolve button, because it would be a second way to do the same thing.

## Expanded panel

Expanded, rows use the extra width through a container query. No separate layout. Each screen's header
has its own expand button, so they share one expanded state; it resets when the panel goes away.

## Access

A person sees what the Board already lets them see. A refused create or reply shows as an error.

## Risks

- **Open work beside Tasks** may read as two lists. Open work stays below Pages; renaming or hiding
  it is a follow-up if it confuses people.
- **Moving the ticket window's logic** could break it. Its existing tests run unchanged.
