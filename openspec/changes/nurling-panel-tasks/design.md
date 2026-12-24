# Design

## Where it sits

Panel order becomes: avatar and name, Computer, **Tasks**, Routines, Pages, Open work, Settings.
Tasks goes above Routines because "what is it doing for me now" is asked more often than "what runs
on a schedule", and Needs you should be visible without scrolling. Each group shows at most five
rows, so Routines stays within reach; Show all leads to the rest.

## Overrides without conflicts

Whole-file overrides of upstream files (a build alias that swaps `bot-panel.tsx` for a fork copy)
were considered and rejected. Git would report no conflict, but upstream's fixes to that file would
silently stop reaching us, and a changed prop would break at build or run time.

Instead we use the pattern the fork already has for `BotPanelExpand` and `BoardView`: a self-contained
fork component plus one line at the mount point. It takes only `botId` and reads everything else
itself, so a change to the panel's props cannot break it. If upstream rewrites the panel, the worst
case is moving one line.

## Data

- `useQuery(tickets.list({ assigneeBotId }))`. The shell already invalidates `tickets.list` on the
  `board` change, so the panel needs no stream of its own. `workingBotId` on each row says whether a
  run is active.
- Grouping is a pure function, `panelTasks(tickets, now)`, in `packages/core/src/nurlings-board`,
  so mobile can reuse it later. A ticket is in exactly one group: Needs you wins over status.
  Closed and archived tickets are left out.
- Creating uses the existing `quickAddTicket` with this Nurling as the owner. A failed create keeps
  the text.
- The Board gate reads `useWorkspaceApps()`; the query does not run while the Board is off.
- The ticket window is the existing `TicketModal`, loaded lazily so the chat bundle does not grow.

## Expanded panel

Expanded, the section uses the extra width through a container query: a row's context and date move
onto the title's line. No separate layout.

## Access

A person who cannot edit the Nurling sees what the Board already lets them see. Creating follows the
server's existing check, and a refusal shows as an error under the field.

## Risks

- **Open work beside Tasks** may read as two lists. They stay apart (Open work is below Pages).
  If it confuses people, renaming or hiding Open work is a follow-up.
- **Panel length:** bounded by five rows per group and a folded Done.
