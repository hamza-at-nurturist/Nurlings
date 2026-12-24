## ADDED Requirements

### Requirement: Link to the board filtered by Nurling

The web Board SHALL start filtered to the Nurling named by the `bot` parameter in its URL, and show
everyone when the parameter is missing or unknown.

#### Scenario: Opening from a Nurling's panel

- **WHEN** a person chooses Show all in a Nurling's Tasks section
- **THEN** the Board opens showing only that Nurling's tickets, and the filter can be changed
