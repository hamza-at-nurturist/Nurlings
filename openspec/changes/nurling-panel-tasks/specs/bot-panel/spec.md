## ADDED Requirements

### Requirement: A Nurling's panel shows its tasks

The web app SHALL show a Tasks section in a bot's settings panel, between Computer and Routines,
backed by the Board tickets that bot owns. The section SHALL show the groups Needs you and Working,
and its heading SHALL open a list of all groups inside the panel. An empty group SHALL be hidden.

#### Scenario: Grouping

- **WHEN** a ticket is done, won't do or closed
- **THEN** it is under Resolved
- **AND** any other ticket that is in review, blocked or waiting on the user is under Needs you
- **AND** the remaining tickets are under Working (in progress) or Up next (to do)

#### Scenario: Archived tickets

- **WHEN** a ticket is archived
- **THEN** it is not in the panel

#### Scenario: Live changes

- **WHEN** a ticket changes while the panel is open
- **THEN** the panel updates without a reload

#### Scenario: Long groups

- **WHEN** a group in the section has more than five tickets
- **THEN** the section shows five, and the full list shows all of them

#### Scenario: No tickets

- **WHEN** the bot owns no tickets
- **THEN** the section shows only its heading and the add field

#### Scenario: Board off

- **WHEN** the Board app is off for the account
- **THEN** the section is absent and requests nothing

### Requirement: Work on a task beside the chat

The panel SHALL open a ticket inside itself, leaving the chat visible, with its description, files,
activity and a reply box, and SHALL let a person approve it, move to the previous or next task, and
open the full ticket window.

#### Scenario: Going back

- **WHEN** a person chooses Back or presses Escape in an open task
- **THEN** the panel returns to where the task was opened from, and the chat is unchanged

#### Scenario: Replying

- **WHEN** a person replies in an open task
- **THEN** the reply is added to the ticket's activity, as it is from the ticket window

#### Scenario: Approving

- **WHEN** a person approves a ticket in review from its row or its task view
- **THEN** it moves to Resolved

### Requirement: Add a task from the panel

The Tasks section SHALL let a person create a ticket owned by that bot.

#### Scenario: Adding a task

- **WHEN** a person types a task and presses Enter
- **THEN** a ticket owned by this bot is created and the field empties

#### Scenario: Adding fails

- **WHEN** the server refuses the new ticket
- **THEN** the text stays and an error shows
