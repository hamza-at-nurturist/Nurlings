# Design

## The board in the workspace app rail

Upstream replaced the rail's single board link with a list of workspace apps
(`WORKSPACE_APPS` in `@rakazo/contracts`: mail, calendar, board, collections), each a Lab the
account turns on. The rail shows Chats plus every enabled app, and mobile gets a matching workspace
menu that opens each app's `mobilePath`. Upstream also renamed its board to Tasks.

What we do:

| Piece               | Fork rule                                                                                                                                                |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Route               | `/app/board` stays the board's web path and renders `BoardPage`, which returns our `BoardView`. `UpstreamBoardPage` takes the merge and stays unrouted.  |
| Enabled             | The `board` Lab, or `TICKET_BOARD_ENABLED=true` for every account, as today.                                                                             |
| Label               | "Board" (decision 1). One change in `workspaceAppLabel("board")`, so web, desktop and mobile agree.                                                      |
| Order               | Board first after Chats (decision 2): `board` moves to the front of `WORKSPACE_APPS`.                                                                    |
| Mobile              | The board's `mobilePath` is `/nurlings/board`, so the workspace menu, like the home header button, opens our screen. Upstream's `/board` stays unlinked. |
| Mail, Calendar, CRM | Taken as upstream built them: off until the account turns them on in Labs. They never replace or hide the board.                                         |
| Ticket deep links   | Unchanged: web `/app/board?ticket=`, mobile `/nurlings/ticket`.                                                                                          |

If the maintainer picks "Tasks" or upstream's order, the label or order change is dropped and
nothing else moves.

## Board live updates

At the Dec 5 sync upstream kept a compatibility shim: board changes went out on the shared
space-change stream and on the old dedicated board stream that our board follows. This sync removes
the shim: `boards.subscribe`, `BoardEvent`, `BoardEvents.follow` and the per-ticket payload are gone.

We move to the shared signal rather than bring the old stream back, because restoring removed
contract and route code would conflict on every later sync.

- **Web `BoardView`:** refetches the ticket list on each `board` space change, the same signal
  upstream's page uses. The open ticket's activity refetches on the same signal.
- **Mobile `nurlings-board`:** the event stream helper follows the space-change stream and keeps
  its reconnect and backoff. Because the signal no longer names a ticket, the open ticket's
  activity revision bumps on every board change; one ticket is open at a time, so the cost is one
  extra fetch.
- `tickets.events` and other fork-only routes that read the removed stream are switched to the
  shared signal or removed if nothing uses them.

## Per-bot access on the board

Upstream added `bots.access` with roles and private per-member chats. A user may now see a Space
whose Nurlings they cannot all use. On the board:

- @-mention suggestions and the owner picker list only Nurlings the user can use.
- A mention or an owner assignment naming a Nurling the user cannot use is refused with the same
  error upstream uses for other bot actions, and wakes no one.
- Owner wakes, date reminders and mention wakes check the same access the run path checks, so a
  Nurling whose access changed after it was assigned is not woken. The ticket keeps its owner.

## Self-update stays off

Upstream added an opt-in update button on `/admin` and turned the updater on by default for Linux
installs. Our `external-links` spec requires the server self-update to be disabled, not re-pointed,
so a client server can never be replaced by an upstream build. We take the code; the brand flag
keeps the server answering that self-update is switched off, the button shows that state, and
neither our Coolify compose nor our copy of the installer enables the updater. Compose log limits,
the Postgres wait and the API stop grace period are taken in `infra/compose` where they keep the
compose-env test green; `deploy/coolify/docker-compose.yml` gets only the new optional env keys.

## Billing stays off

Seat billing, onboarding checkout, starter credits ("Try with Rakazo credits") and the plan banner
changes are server and UI code gated on billing being configured. With no Stripe settings the app
already reports billing disabled; we check each new entry point (onboarding credit choice, seat
runner, checkout routes, starter credit grant) reads that same flag and shows nothing. Code needed
to compile stays; nothing is turned on.

## Avatars

Upstream's visual avatar pack chooser, mascot accessories and custom style previews land in the
avatar studio and settings. As in earlier syncs, Glint | Flat (`botAvatarFinish`) stays the only
style setting: the pack chooser and previews are not rendered, and the organic-only picker rule in
`user-facing-branding` holds. Right-click avatar download is taken.

## Skipped areas

- `apps/exact` stays deleted: modify/delete conflicts resolve to delete.
- Apple Watch native sources take the merge and stay unwired from the app config; the watch call
  key route is inert without a paired watch.
- `apps/www` stays ours except the two pure fixes in the proposal.
- New upstream-only workflows get the `github.repository == 'elie222/rakazo'` guard the fork already
  uses.

## Merge notes

Smaller calls made while resolving the merge, kept here so the next sync knows why:

- iOS self-signed build overrides, snap and winget publishing, and the self-hosted support prompt
  stay out, matching the skipped areas.
- Board appears once in the rail; it is not repeated in the new Apps menu.
- The desktop offline window, Point and Ask window titles and the macOS permission prompts (English,
  Spanish, Polish) take their names from `@nurlings/brand`.
- Ticket uploads take upstream's streamed upload path; size and type checks are unchanged.
- The Coolify compose gets the new optional env keys but no updater URL or token; the compose-env
  test treats that stack as having no updater, which keeps self-update off there.
- The mobile `preview` profile takes upstream's localhost guard for device builds without joining
  the release profiles' placeholder checks.
- Our organic avatars follow the pointer with their own code, so upstream's shared gaze test runs
  against the logo avatars that still use the shared hook. Reselecting the Default look keeps a
  bot's accessories, as upstream's "Own shape" does.
- New links to upstream's self-host docs point at the same pages in our repo's `docs/`.
- Ratchet baselines grow only for fork files the new upstream ratchets now count.
