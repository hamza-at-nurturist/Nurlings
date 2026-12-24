# Board tickets

## ADDED Requirements

### Requirement: A task's stage has its own icon

The system SHALL show a distinct icon for each ticket status wherever a ticket's status is shown, so
that stages can be told apart without colour.

#### Scenario: Stages differ in shape

- **WHEN** tickets in different statuses are shown together
- **THEN** each status has a different icon shape
- **AND** the same status has the same icon on the Board, in the ticket window, in a Nurling's panel
  and in chat

### Requirement: The icon moves only while a Nurling is working

The system SHALL animate a ticket's icon while a Nurling has an active run for that ticket and the
ticket is not finished, and at no other time except once when an icon on screen turns to Done. Text in
the mobile app's chat MAY show the same icon still.

#### Scenario: Work starts and stops

- **WHEN** a Nurling's run for an unfinished ticket is active
- **THEN** the ticket's icon moves
- **AND** it stops when no run for the ticket is active

#### Scenario: Reduced motion

- **WHEN** the person's device asks for reduced motion
- **THEN** no icon moves, and a ticket being worked on still has its own icon

### Requirement: Task links in chat show the current stage

The system SHALL show a ticket's current icon beside a link to that ticket in chat.

#### Scenario: The stage changes after the message

- **WHEN** a linked ticket changes status after the message was sent
- **THEN** the link shows the new status without a new message

#### Scenario: The ticket cannot be read

- **WHEN** a link names a ticket the Board does not list
- **THEN** the link is shown without an icon
