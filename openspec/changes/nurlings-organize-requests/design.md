# Design

## Instructions

A new fork-owned prompt file holds one short block. It is added to a run only when the run is a
person's message in the Nurling's own chat and `ticket_create` is offered, so it follows the
existing rules for the Board, private chats and disabled tools instead of repeating them. Its content:

- when a request is a ticket and when it is not;
- look for a related open ticket (`board_tickets`) before creating one;
- write a description that stands alone, since the background run should not have to guess from chat,
  and name any files the person sent;
- once the ticket is started, do not also do the work in chat; answer with one line;
- ask first when the request is too unclear to start.

What each status means goes with the ticket-run guidance, for every ticket run.

## Starting the work

A Nurling's own ticket wakes nobody today, on purpose: a Nurling may file something for later, and two
Nurlings must not wake each other in a loop. That default stays. `ticket_create` and `ticket_update`
gain an optional `work_now`. It is honoured only in a run started by a person's chat message and only
for a ticket the Nurling owns, so background work can never start more background work. A ticket with
a future start date waits for it. Starting uses the existing `wakeTicketAssignee`, which already
absorbs a second wake while one is queued.

For a follow-up, the Nurling updates the ticket (reopening it if it was in review or done) with
`work_now`.

## Chatting while it works

Ticket runs and chat runs of the same Nurling already run side by side. They share one computer: when
it is free, a person's message goes first. If the ticket run is already using it, a chat message that
needs the computer waits until it is released. Messages that do not need it are answered at once.
This is today's behaviour and does not change.

## Reporting back to chat

Background runs may not write to chat, and that rule stays. Instead, when a ticket run ends, one
fork-owned function decides whether to post:

- only for a ticket created from a chat (it stores that chat's thread);
- only when this run moved it to In review, Done or Blocked, or when the run failed for good;
- at most one message per run, keyed by the run, so a retry cannot repeat it.

The text is the Nurling's latest comment from that run, shortened, then the ticket's title as a link.
Reusing the comment avoids another model call and keeps the chat and the Board saying the same thing.
An ask or approval card already appears in chat, so a run that ended waiting on one posts nothing more.
Ticket titles and comments a Nurling writes are redacted when saved, so the Board and the chat are
both covered.

A failure here is logged and never fails the finished run.

## Link

The link is the Board address with the ticket (`/app/board?ticket=<id>`), and the Board opens that
ticket. This change builds on `nurling-panel-tasks`, so the web chat opens the Nurling's own tickets in
its panel and any other ticket on the Board. The mobile app opens its ticket screen.

## Files sent in chat

A ticket lists files from its runs and its comments, not from chat. When a Nurling creates or updates a
ticket while answering a person, the files sent with that message are added to the ticket as the
person's attachment, once each. The background run then gets them the way it gets any ticket file.

## Measuring judgment

Whether a request "is real work" is the model's judgment, so it is checked with the existing opt-in
eval harness, by which tools were called: about ten requests that should become a ticket, ten that
should not, and follow-ups that should reuse one. It runs before release and after wording changes.

## Risks

- **Too many tickets.** Small requests may become tickets until the wording is tuned. The evals and
  one prompt file make that quick to adjust.
- **Work done twice,** in chat and in the background. Covered by an eval case.
- **Lost context.** The background run reads the ticket, not necessarily the whole chat. The
  description rule and a test with an attached file cover it.
