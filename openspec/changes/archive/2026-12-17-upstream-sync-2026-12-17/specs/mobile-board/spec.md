## MODIFIED Requirements

### Requirement: The fork's Board owns its own route

The Board and Ticket screens SHALL live at `/nurlings/board` and `/nurlings/ticket`, and every
entry (home header, Settings > Board, the workspace apps menu, push notifications, deep links)
SHALL open them. No entry SHALL navigate to `/board`, which belongs to the upstream board screen
kept unlinked in the tree.

#### Scenario: Settings entry

- **WHEN** the ticket board is enabled and the user picks Board in Settings
- **THEN** the Nurlings Board screen opens

#### Scenario: Workspace apps menu

- **WHEN** the ticket board is enabled and the user picks Board in the workspace apps menu
- **THEN** the Nurlings Board screen opens

#### Scenario: Upstream board unreachable

- **WHEN** any in-app link or notification is followed
- **THEN** none navigates to `/board`

### Requirement: The Board stays current

While the Board or a ticket is on screen and the app is in the foreground, changes SHALL appear
without a manual refresh, from the Space's shared change stream that the web board uses,
reconnecting after a dropped connection. While a Nurling has an active run for the open ticket its
activity SHALL refetch every few seconds. Pull to refresh SHALL reload the board. Returning to the
app from the background SHALL reload it.

#### Scenario: Another client moves a ticket

- **WHEN** a ticket is moved from the web while the Board is open on the phone
- **THEN** the card moves on the phone without the user doing anything

#### Scenario: Nurling comments

- **WHEN** a Nurling comments on the open ticket
- **THEN** the comment appears at the bottom of the Activity segment
