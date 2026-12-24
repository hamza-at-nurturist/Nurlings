## MODIFIED Requirements

### Requirement: The Board is a workspace app in the rail

On web and desktop the Board SHALL be the `board` workspace app at `/app/board`, shown in the app
rail as "Board", first after Chats, whenever the account has the board on. It SHALL open the
fork's board (two-pane ticket modal, wakes, mentions, files, archive and restore). Other workspace
apps (Mail, Calendar, Lists) SHALL appear only when the account turns them on in Labs and SHALL NOT
replace or hide the Board.

#### Scenario: Board on, no other apps

- **WHEN** an account has only the board on
- **THEN** the rail shows Chats and Board, and Board opens the fork's board

#### Scenario: Other apps turned on

- **WHEN** the account also turns on Mail and Lists in Labs
- **THEN** the rail shows Chats, Board, Mail and Lists, and Board still opens the fork's board

#### Scenario: Board off

- **WHEN** neither the account nor the deployment has the board on
- **THEN** the rail shows no Board tile
