## ADDED Requirements

### Requirement: The Board is a workspace app in the rail

On web and desktop the Board SHALL be the `board` workspace app at `/app/board`, shown in the app
rail as "Board", first after Chats, whenever the account has the board on. It SHALL open the
fork's board (two-pane ticket modal, wakes, mentions, files, archive and restore). Other workspace
apps (Mail, Calendar, CRM) SHALL appear only when the account turns them on in Labs and SHALL NOT
replace or hide the Board.

#### Scenario: Board on, no other apps

- **WHEN** an account has only the board on
- **THEN** the rail shows Chats and Board, and Board opens the fork's board

#### Scenario: Other apps turned on

- **WHEN** the account also turns on Mail and CRM in Labs
- **THEN** the rail shows Chats, Board, Mail and CRM, and Board still opens the fork's board

#### Scenario: Board off

- **WHEN** neither the account nor the deployment has the board on
- **THEN** the rail shows no Board tile

### Requirement: The Board follows the shared space-change signal

The web Board and the open ticket SHALL refresh when the Space's shared change stream reports a
board change, with no separate board stream.

#### Scenario: A Nurling moves a ticket

- **WHEN** a Nurling moves a ticket to In review while the Board is open
- **THEN** the card moves without a reload

#### Scenario: A comment on the open ticket

- **WHEN** a Nurling comments on the ticket open in the modal
- **THEN** the comment appears in its activity without a reload

### Requirement: Board Nurlings follow per-bot access

Mention suggestions and the owner picker SHALL list only Nurlings the user can use. Mentioning or
assigning a Nurling the user cannot use SHALL be refused and SHALL wake no one. Owner wakes, date
reminders and mention wakes SHALL NOT run a Nurling the ticket's user can no longer use; the ticket
keeps its owner.

#### Scenario: A Nurling the user cannot use

- **WHEN** a Space has a Nurling with access limited to other members
- **THEN** that Nurling is not offered in the user's mention list or owner picker

#### Scenario: Access removed after assignment

- **WHEN** a ticket's owner becomes a Nurling its user can no longer use and its start time arrives
- **THEN** no wake runs and the ticket keeps its owner
