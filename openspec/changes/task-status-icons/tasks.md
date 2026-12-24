# Tasks

## 1. Icon

- [x] Add the shapes and the choice of icon for a ticket to core. Verify: unit tests cover every
  status, with and without a working Nurling.
- [x] Draw the icon on web, with the moving ring, the Done tick and reduced motion. Verify: unit
  tests, and a browser check in dark and light.
- [x] Draw the icon on mobile. Verify: unit tests.

## 2. Where it shows

- [x] Replace the dots on the Board, in the ticket window, in the panel's tasks and in the activity
  on web. Verify: no use of `STATUS_DOT` remains.
- [x] Tint the Board's column headings. Verify: text contrast is at least 4.5:1 in dark and light.
- [x] Show the icon beside task links in chat on web. Verify: tests cover a status change, a ticket
  that cannot be read, and no request in a chat without task links.
- [x] Replace the dots and add the icon to task links in chat on mobile. Verify: unit tests.

## 3. Checks

- [x] Extend the panel tasks e2e with a task being worked on and a task link in chat. Verify: runs in
  CI; its screenshots go in the PR.
- [x] Typecheck, lint and repository checks pass, and no `messages.po` changes.
