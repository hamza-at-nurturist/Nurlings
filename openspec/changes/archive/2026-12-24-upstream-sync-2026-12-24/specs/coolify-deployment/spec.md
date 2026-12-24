## ADDED Requirements

### Requirement: Sensitive optional features stay off until the operator turns them on

The compose file SHALL pass the settings for Chrome session sync, Telegram Business mode, Code Mode,
store billing and compressed or incremental computer backups without a default, so each stays off
until the operator sets it. The release check against upstream SHALL stay off whatever is set.

#### Scenario: A client server with none of them set

- **WHEN** the stack runs without these variables
- **THEN** Settings shows no Chrome session sync, a connected Telegram bot does not answer business chats, and no store purchase is offered

#### Scenario: Release check variable set

- **WHEN** the operator sets the release check variable to true
- **THEN** the server still does not compare its build with upstream's releases
