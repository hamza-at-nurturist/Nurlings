# Proposal

## Why

On the phone, a Nurling's screen lists settings: Computer, Routines, Pages, Artifacts. It does not
say what the Nurling is doing, what waits on you, or what it made. The web side panel already shows
its tasks; on the phone you have to open the Board, find the Nurling and page through six columns.

## What Changes

Two sections appear on the mobile Nurling screen, between the name and the settings rows.

- **Tasks**: up to three tasks, those that need you first, then those in progress. A row shows the
  Board's status icon (turning while a run works on it), the title, the status with the latest
  comment, and the task's age. A task with an image shows it under the row. Tapping opens the ticket
  screen; a task in review has Approve on its row.
- **All tasks** opens the Board filtered to this Nurling.
- **Recent work**: a sideways strip of the newest pages and files the Nurling made. Pages show
  their live preview, images show themselves, other files show their type. The Pages and Artifacts
  rows below open the full lists.

Each section is absent when it has nothing to show, and Tasks is absent while the Board is off, so a
new Nurling's screen looks as it does today. Every existing row stays.

## Out of scope

- An ask field at the bottom: this screen opens from the chat, one tap back.
- Moving Edit onto the avatar, or restyling the header and rows. Those lines belong to upstream.
- Web and desktop, whose panel has its own task list.

## Impact

- **Upstream mergeability:** the sections live in new fork-owned files. Upstream files change in two
  places: an import and one JSX line in `apps/mobile/app/bot-profile.tsx`, and one mock in its test.
- **No backend change:** it reads the ticket, page and artifact lists that exist. No contract,
  migration or dependency.
- **New copy:** "All tasks" names where the link goes; "Recent work" is the strip's only label. "Approve
  {title}" is read aloud only, so the button makes sense outside its row. "Tasks", "Approve", "Page",
  "Image" and the status names exist already. Translation catalogs are not regenerated here.
- Reaches phones with the next app build.
