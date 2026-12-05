# Design

## Archive and restore on our board

Upstream's archive is a nullable `tickets.archivedAt`. Archiving keeps the ticket's status, owner,
dates, comments and files; restoring clears the column. We keep upstream's server contract as is
(`archived` on `tickets/update` and `ticket_update`, `scope: "board" | "open" | "archived"` on
`tickets/list`, `archived` on `board_tickets`, restore wakes the owner unless the owner restored it)
and add the fork's rules on top.

### Where archived tickets are excluded

| Path                                                  | Rule                                                                                                                                                                                         |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tickets/list` default scope, `board_tickets` default | `archivedAt IS NULL` (upstream). Our column counts and Nurling filter are computed from this list, so they exclude archived tickets with no extra query.                                     |
| `runTicketDates` (start, heads-up, overdue)           | Treats an archived ticket like a closed one: reminders that come due are marked handled and nothing is sent. The reconciler still finds them, so nothing waits to replay on restore.         |
| Restore                                               | Upstream's restore wake covers the owner. Reminders whose time passed while archived are not replayed; a future one is enqueued again by the reconciler. No overdue push is sent on restore. |
| `wakeMentionedBot`, owner wake from a comment         | Return without a run when the ticket is archived. The comment is still saved.                                                                                                                |
| `wakeTicketAssignee`                                  | Already filters `archivedAt: null` upstream.                                                                                                                                                 |

### UI

- **Web ticket modal:** Archive sits in the modal's menu beside Delete. On an archived ticket the
  reply box is replaced by one Restore button and the properties are read-only.
- **Web board:** an Archived entry in the board header's menu opens a plain list of archived tickets
  (no columns); opening one shows the modal with Restore. No extra chrome when nothing is archived.
- **Mobile:** Archive in the card's long-press menu and the ticket screen's header menu; Archived in
  the board header menu; Restore on an archived ticket.
- New copy: "Archive", "Restore", "Archived", "No archived tickets", "Could not archive the ticket",
  "Could not restore the ticket" (the last two are upstream's strings).

### What we do not take

Upstream's `UpstreamBoardPage` and mobile `app/board.tsx` take the merge as is (wider dialog, scope
picker) so later merges stay clean, but they stay unrouted. Our `BoardView` and the
`nurlings/board` screen are what users see.

## Skipping the Exact app

`apps/exact` and `.github/workflows/release-exact.yml` are removed in the merge commit itself, so the
history shows upstream's commits and our removal in one place. Root workspace, lint, typecheck and
CI paths that name `apps/exact` are dropped with it. The next sync sees them as deleted on our side
and keeps them deleted.

## Settings (#7648)

Upstream moved every settings screen onto shared `SettingsRows` patterns. Our additions (Glint | Flat
in `AccountSettingsOverlay`, Messaging fork changes, the per-account board toggle on web and mobile)
are rewritten onto the new rows rather than kept in the old layout, so the settings ratchets
(`settings-surfaces`, `settings-icon-button-size`) pass.
