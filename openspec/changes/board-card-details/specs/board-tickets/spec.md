## ADDED Requirements

### Requirement: Columns carry their stage's tint

Every Board column SHALL have a light tint of its stage's colour that ends below its last card. A card
SHALL still drop on a column anywhere down its height.

#### Scenario: Short column

- **WHEN** Blocked holds no tickets and the user drops a card far below its heading
- **THEN** the card moves to Blocked

### Requirement: A card shows its ticket's newest image

The ticket list SHALL return the newest image among the files the ticket's files list shows, or none,
without more queries per ticket. A card whose ticket has one SHALL show it across its top, loaded when
the card is near the visible area. Clicking it SHALL open the ticket like the rest of the card.

#### Scenario: Image delivered

- **WHEN** a Nurling's run for the ticket saves a text file and then an image
- **THEN** the card shows the image

#### Scenario: No image

- **WHEN** the ticket has only a text file
- **THEN** the card shows no picture and still shows its file count

### Requirement: A card shows a raised priority

The card of an unfinished ticket SHALL show a flag and the priority's name when it is High or Urgent,
and nothing for Low or Normal.

#### Scenario: Urgent

- **WHEN** an unfinished ticket is Urgent
- **THEN** its card shows a flag and "Urgent"

#### Scenario: Finished

- **WHEN** an Urgent ticket is Done
- **THEN** its card shows no flag

### Requirement: Add a ticket in the To do column

The To do column SHALL have a field after its cards that creates a To do ticket from its text on
Enter. While the Board is filtered to a Nurling, that Nurling SHALL own the ticket; otherwise the
rules for a ticket without an owner apply. If creating fails the text SHALL stay.

#### Scenario: Filtered Board

- **WHEN** the Board shows only Scout's tickets and the user adds "Call the county" in To do
- **THEN** a To do ticket owned by Scout is created and its card is in view

#### Scenario: Creating fails

- **WHEN** the server refuses the ticket
- **THEN** the error shows and the text is still in the field
