## ADDED Requirements

### Requirement: A Nurling's panel shows its tasks

The web app SHALL show a Tasks section in a bot's settings panel, between Computer and Routines,
listing the Board tickets that bot owns in the groups Needs you, Working, Up next and Done. Each
ticket SHALL be in one group, and an empty group SHALL be hidden.

#### Scenario: Grouping

- **WHEN** the bot owns a ticket that is waiting on the user, in review or blocked
- **THEN** it is under Needs you, whatever its status
- **AND** other tickets are under Working (doing), Up next (to do) or Done (finished within a week)

#### Scenario: Live changes

- **WHEN** a ticket changes while the panel is open
- **THEN** the section updates without a reload

#### Scenario: Long lists

- **WHEN** a group has more than five tickets
- **THEN** it shows five, and Show all opens the Board filtered to this bot

#### Scenario: No tickets

- **WHEN** the bot owns no tickets
- **THEN** the section shows only its heading and the add field

#### Scenario: Board off

- **WHEN** the Board app is off for the account
- **THEN** the section is absent and requests nothing

### Requirement: Add and act on tasks from the panel

The Tasks section SHALL let a person create a ticket owned by that bot, approve a ticket in review,
and open a ticket in the ticket window without leaving the chat.

#### Scenario: Adding a task

- **WHEN** a person types a task and presses Enter
- **THEN** a ticket owned by this bot is created and the field empties

#### Scenario: Adding fails

- **WHEN** the server refuses the new ticket
- **THEN** the text stays and an error shows

#### Scenario: Opening a task

- **WHEN** a person chooses a task
- **THEN** the ticket window opens over the chat, and closing it returns to the same chat and panel
