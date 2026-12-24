# Tasks

- [x] Add the nullable source-thread reference to tickets, with an additive migration. Verify: the
  migration applies, and tickets without it behave as before.
- [x] Add `work_now` to `ticket_create` and `ticket_update`. Verify: tests show it starts one run from
  a person's chat message, and is ignored from ticket, routine, helper and Nurling-to-Nurling runs,
  for a ticket another Nurling owns, and before a future start date.
- [x] Add the instruction block and the status meanings in a fork-owned prompt file. Verify: tests
  show it only in a person's run in the Nurling's own chat with the ticket tools offered, and absent
  with the Board off, in groups, private chats, messaging and calls.
- [x] Post the result to the chat when a ticket run ends. Verify: tests for review, done, blocked and
  failed; nothing for a ticket not created from chat, an unchanged status, or a pending ask or
  approval card; one message when completion is retried; secrets redacted.
- [x] Open the ticket named in the Board's address. Verify: component test; an unknown id shows the
  Board.
- [x] Check that a file sent in chat reaches the background run. Verify: a test creates a ticket from
  a message with an attachment and the ticket run can read it.
- [ ] Add eval cases for becoming a ticket, staying in chat, reusing a ticket and not doing the work
  twice. Verify: the harness's offline tests pass; a live run is recorded in the PR in words.
  Cases and offline tests are in; the live run needs a model key and has not been done.
- [x] Try it end to end in a running app: a real task, a quick question sent meanwhile, a follow-up
  and a blocked task. Verify: screenshots in the PR.
  Done with a scripted model, which shows the flow but not how well a real model judges requests.
- [x] Run typecheck, lint, unit and database tests, ratchets and `pnpm brand:check`. Verify: all pass.
