## ADDED Requirements

### Requirement: Archive and restore a ticket

The user SHALL be able to archive a ticket from the ticket modal's menu and from a card's menu, and
to restore an archived ticket. A Nurling SHALL be able to archive or restore a ticket through
`ticket_update` with `archived`. Archiving SHALL keep the ticket's status, owner, dates, comments,
files and activity. Restoring a ticket that is To do, In progress or Blocked SHALL wake its owner,
unless the owner is the Nurling that restored it or the ticket's start is still in the future.

#### Scenario: The user archives a ticket

- **WHEN** the user chooses Archive on a ticket in To do
- **THEN** the ticket leaves the board, and its status, owner and activity are unchanged

#### Scenario: The user restores a ticket

- **WHEN** the user restores an archived ticket in To do that has an owner
- **THEN** the ticket returns to its column and the owner is woken once

#### Scenario: Restoring a finished ticket

- **WHEN** the user restores an archived ticket in Done
- **THEN** the ticket returns to Done and no Nurling is woken

#### Scenario: A Nurling restores its own ticket

- **WHEN** a Nurling restores a ticket it owns with `ticket_update`
- **THEN** the ticket returns to the board and that Nurling is not woken again

### Requirement: Archived tickets stay off the board

The board, its column counts, the Nurling filter and the default `board_tickets` listing SHALL leave
archived tickets out. The board header's menu SHALL offer an Archived view that lists archived
tickets, and opening one SHALL show the ticket with a Restore button in place of the reply box.

#### Scenario: Column count

- **WHEN** To do holds three tickets and one of them is archived
- **THEN** To do shows two cards and a count of 2

#### Scenario: Archived view

- **WHEN** the user opens Archived from the board header's menu
- **THEN** the archived tickets are listed, and opening one shows Restore instead of the reply box

#### Scenario: A Nurling lists tickets

- **WHEN** a Nurling calls `board_tickets` without `archived`
- **THEN** archived tickets are not returned, and calling it with `archived: true` returns only them

### Requirement: Archived tickets do not wake or remind

While a ticket is archived, a start that arrives, a due heads-up and an overdue push SHALL NOT wake
or notify anyone, and a comment or mention on it SHALL be saved without waking any Nurling.
Reminders whose time passed while the ticket was archived SHALL NOT be sent when it is restored;
reminders still in the future SHALL fire as usual after it is restored.

#### Scenario: Due passes while archived

- **WHEN** an archived ticket's due passes and it is restored the next day
- **THEN** no heads-up or overdue push is sent for that due

#### Scenario: Start still ahead on restore

- **WHEN** a ticket with a start next week is archived and restored today
- **THEN** the restore wakes no one, and the owner is woken when the start arrives

#### Scenario: Mention on an archived ticket

- **WHEN** a Nurling comments on an archived ticket and mentions another Nurling
- **THEN** the comment is saved and the mentioned Nurling is not woken
