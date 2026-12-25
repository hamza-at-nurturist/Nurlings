# Design

## One component, one line upstream

`NurlingOverview` takes the Nurling and does its own reading. `bot-profile.tsx` only renders it. A
separate screen would avoid even that line, but every link to the Nurling screen would then need
changing, which touches more upstream files.

## Same task rules as web

`panelTasks` in `@rakazo/core/nurlings-board` already sorts tickets into Needs you, Working, Up next
and Resolved for the web panel. Mobile uses it, so both clients agree. The lists
are read with `useScreenQuery` like the rest of the screen, and read again on the "board",
"artifacts" and "pages" Space changes while it is focused. A run can end without changing its
ticket, so the ticket list is also read every five seconds while a run works, as on web, and only
while the screen is focused and the app is in the foreground.

Approve uses `useSave`. The server refuses a ticket that has left review, so a failure shows an alert
and reads the list again.

## Recent work

Pages and artifacts are separate lists, merged by date and cut to eight. Artifacts are read with
`madeByBots`, or the user's own uploads would count as the Nurling's work. The page list puts pinned
pages first, so it is read at its maximum of sixty: more pins than that would hide newer pages.

The page list holds only the viewer's own pages from the Nurling's own chat, so pages made in a group
do not appear, while files made in a group do.

The artifact list names a file by its first version. An image with more than one version looks its
newest up before showing it, and an image made in a group is read through that group.

The chat's page card cannot be reused: its fade and scale are fixed for a full-width card. The tile
draws its own from the same page document, laid out at phone width. Each is a web view, so at most
three are drawn; the rest, and any that
cannot be loaded, show the page icon. A page whose own code fails says so, as in the chat.

## All tasks

The Board screen is fork-owned. It gains an optional Nurling in its address that sets the filter it
already has, instead of a second list screen.
