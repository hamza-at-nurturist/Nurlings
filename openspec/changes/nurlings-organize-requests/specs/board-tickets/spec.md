## ADDED Requirements

### Requirement: Nurlings turn chat requests into tickets

With the Board on, a Nurling SHALL be instructed to create a ticket it owns for a request in its own
chat that takes several steps or ends in something to deliver, to answer quick questions in chat, and
to use a related open ticket instead of creating another.

#### Scenario: Real work

- **WHEN** a person asks for work with something to deliver
- **THEN** the Nurling creates a ticket, starts it, and answers in chat with a link to it

#### Scenario: Quick question

- **WHEN** a person asks a quick question
- **THEN** the Nurling answers in chat and creates no ticket

#### Scenario: Follow-up

- **WHEN** a person adds to a request that has an open ticket
- **THEN** the Nurling updates that ticket and continues the work

#### Scenario: Where it does not apply

- **WHEN** the Board is off, or the conversation is a group, a private chat in a shared Space, a
  messaging app or a call
- **THEN** the Nurling is not given these instructions

### Requirement: Start a ticket from chat

A Nurling SHALL be able to start background work on a ticket it owns, only while answering a person's
chat message.

#### Scenario: Starting now

- **WHEN** a Nurling creates or updates its own ticket from a person's chat message and asks to start
- **THEN** one background run starts on that ticket

#### Scenario: Background work cannot start more

- **WHEN** a ticket run, routine, helper or another Nurling's message asks to start a ticket this way
- **THEN** the ticket is saved and no run starts

### Requirement: Report ticket results to the chat they came from

A ticket created from a chat SHALL post at most one short message to that chat for each background
run that moves it to In review, Done or Blocked, or that fails, with a link to the ticket.

#### Scenario: Result ready

- **WHEN** a ticket run ends after moving the ticket to In review, Done or Blocked
- **THEN** the chat shows the Nurling's latest update and a link to the ticket

#### Scenario: Run fails

- **WHEN** a ticket run fails and will not be retried
- **THEN** the chat says the Nurling could not finish, with the link

#### Scenario: Nothing new

- **WHEN** a ticket run ends without such a change, or an ask or approval card is waiting in the chat
- **THEN** no message is posted

#### Scenario: Ticket from the Board

- **WHEN** the ticket was not created from a chat
- **THEN** its results stay on the Board
