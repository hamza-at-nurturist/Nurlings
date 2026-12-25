# Mobile Nurling overview

## ADDED Requirements

### Requirement: A Nurling's screen shows its current tasks

The mobile Nurling screen SHALL show up to three of the Nurling's unfinished Board tickets, those
that need the user before those in progress, each with its status icon, title, status and age. It
SHALL show no task section while the Board is off or when there are no such tickets.

#### Scenario: Waiting on the user

- **WHEN** a Nurling has one ticket in review and one in progress
- **THEN** the ticket in review is listed first with Approve

#### Scenario: Open a task

- **WHEN** the user taps a task
- **THEN** its ticket screen opens

#### Scenario: Board off

- **WHEN** the Board is off
- **THEN** the screen shows no tasks

### Requirement: All tasks opens the Board for that Nurling

All tasks SHALL open the Board filtered to the Nurling, and SHALL show whenever the Nurling has any
ticket on the Board.

#### Scenario: Filtered Board

- **WHEN** the user taps All tasks on a Nurling
- **THEN** the Board opens showing only that Nurling's tickets

### Requirement: A Nurling's screen shows its recent work

The mobile Nurling screen SHALL show the newest pages and files the Nurling made, at most eight,
newest first, and SHALL show no such section when it has made none.

#### Scenario: Page and image

- **WHEN** a Nurling made an image and then a page
- **THEN** the page comes first and tapping it opens the page
- **AND** the image shows its picture

#### Scenario: Read fails

- **WHEN** the lists cannot be read
- **THEN** the rest of the screen still works
