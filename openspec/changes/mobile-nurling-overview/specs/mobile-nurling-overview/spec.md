# Mobile Nurling overview

## ADDED Requirements

### Requirement: A Nurling's screen shows its current tasks

The mobile Nurling screen SHALL show a Tasks section when the Board is on and the Nurling has any
unarchived ticket. It SHALL list up to three tickets, those that need the user before those in
progress, each with its status icon, title and status. To do and finished tickets SHALL NOT be listed.

#### Scenario: Waiting on the user

- **WHEN** a Nurling has one ticket in review and one in progress
- **THEN** the ticket in review is listed first with Approve

#### Scenario: Only tickets that are not current

- **WHEN** a Nurling has only To do and Done tickets
- **THEN** the section lists none and still offers All tasks

#### Scenario: Open a task

- **WHEN** the user taps a task
- **THEN** its ticket screen opens

#### Scenario: Approve refused

- **WHEN** the user approves a ticket that has already left review
- **THEN** an alert says it could not be saved and the list is read again

#### Scenario: Board off

- **WHEN** the Board is off
- **THEN** the screen shows no Tasks section and reads no tickets

### Requirement: All tasks opens the Board for that Nurling

All tasks SHALL open the Board filtered to the Nurling.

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

#### Scenario: Uploaded file

- **WHEN** the user uploaded a file to the chat
- **THEN** it is not shown as recent work

#### Scenario: Image with several versions

- **WHEN** a Nurling has made a second version of an image
- **THEN** the strip shows the second version

#### Scenario: Read fails

- **WHEN** a list cannot be read
- **THEN** what it last held stays, or its items are left out, and the rest of the screen still works
