# Proposal

## Why

Work asked for in chat gets lost in chat: there is no list of what a Nurling was asked to do, what is
running and what is waiting on you. Nurlings can already create Board tickets, but nothing tells them
to do it for a chat request, a ticket a Nurling creates for itself is never started, and ticket work
reports only to the Board, so the person who asked in chat hears nothing back.

## What Changes

When the Board is on, a Nurling organizes chat requests into tickets by itself.

- **Real work becomes a ticket.** That is a request that takes several steps or ends in something to
  deliver. Quick questions, small lookups and conversation are answered in chat as today.
- **It starts right away,** in the background. The chat stays free for other messages.
- **Follow-ups go to the same ticket.** "Also add last month" updates the open ticket instead of
  creating another.
- **Chat stays in the loop.** The Nurling answers with a short line linking the ticket. When the work
  is ready to review, done, blocked or failed, one short message with the link appears in that chat.
- **Statuses mean something:** In progress while working; In review only when there is a result to
  check; Done when nothing needs checking; Blocked, with the question, when it needs the person. An
  unclear request gets a question instead of a ticket in review.

Asking first for every task was considered and rejected: it adds a question to every request.

## Out of scope

- The panel that shows the tasks: `nurling-panel-tasks`. This change works without it, on the Board.
- A checklist of steps on a ticket.
- Group chats, messaging apps, calls, and private chats in a shared Space. A ticket is visible to
  everyone in the Space, so private words must not end up in one; the ticket tools are already
  withheld there.
- A setting to turn it off. Turning the Board off does that.

## Impact

- **Upstream mergeability:** the instructions, the chat message and the start rule live in fork-owned
  files under `packages/adapters/src/tasks/nurlings/`. Upstream files get small hooks: the
  instruction list, two tool definitions and their handlers, and the end of a run. Upstream edits the
  instruction and run files often, so a later sync may need these hooks moved by hand.
- **Database:** one additive migration, a nullable reference from a ticket to the chat it came from.
  The previous release ignores it.
- **Cost:** a request that becomes a ticket uses a second run, so it costs somewhat more than
  answering in chat. The instructions add a few lines to each chat turn while the Board is on.
- **New copy:** none in the interface. The chat messages are the Nurling's own words plus the
  ticket's title as a link; a failed run says "I couldn't finish", needed because the Nurling cannot
  write one itself.
- Nothing contacts Rakazo-owned infrastructure. No new dependency.
