# Board columns and cards that read at a glance

## Why

The Board needs reading card by card. A column's colour stops at its heading, a delivered picture is
only a paperclip and a number, an urgent ticket looks like any other, and a new To do starts far from
the To do column.

## What Changes

- **Tinted columns:** every column has a light tint of its stage's colour and ends where its cards
  end. In review keeps its "Your turn" pill.
- **Picture on the card:** a ticket with images shows the newest one across the top of its card.
- **Add a task in To do:** a quiet field with a plus sign under the To do cards creates a ticket on Enter. With the
  Board filtered to one Nurling, that Nurling owns it, so the new card stays in view.
- **Priority on the card:** High and Urgent show a coloured flag and their name until the ticket is finished.
  Low and Normal show nothing.

On mobile the tint, picture and priority match. The To do field is web only: the phone's quick-add bar
is always on screen below the columns.

Not included: empty icons on every card, custom stages, and narrower empty columns.

## Capabilities

### Modified Capabilities

- `board-tickets`: column tint, card picture, card priority, add in To do.
- `mobile-board`: column tint, card picture, card priority.

## Impact

- The ticket list returns one more field per ticket, read by the query that already counts its files.
  No migration, dependency or environment variable.
- New strings: none. "Add a task", "High" and "Urgent" are already in the app.
