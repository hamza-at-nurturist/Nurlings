## MODIFIED Requirements

### Requirement: Upstream's logo icon set is not offered

The web and mobile bot icon pickers SHALL offer only the original shapes, with no set switcher, and
a stored "rakazo" icon set SHALL resolve to the original shapes, because the other set draws
upstream's logo. No Nurling SHALL be created on the "rakazo" set, however it is created.

#### Scenario: Avatar studio

- **WHEN** the user opens a Nurling's avatar studio
- **THEN** it shows shapes and colors and no icon-set tabs

#### Scenario: A Nurling made by another Nurling

- **WHEN** Chief or another Nurling creates a Nurling for an account whose stored default set is
  "rakazo"
- **THEN** the new Nurling is stored on the original set and draws an organic body

#### Scenario: A Nurling already stored on the logo set

- **WHEN** a Nurling stored on the "rakazo" set with a plain colour is shown after this release
- **THEN** it draws the organic body its id picks, in its colour, on web, desktop, mobile and in
  notifications

### Requirement: Existing avatar choices survive

An account with no saved choice SHALL be on Glint. Stored account and per-bot icon sets other than
"rakazo", and all pins, SHALL keep rendering as they do; a stored "rakazo" set follows "Upstream's
logo icon set is not offered". Settings SHALL NOT offer the `rakazo` set. A previous-release client
or server SHALL ignore the choice without error.

#### Scenario: Account from before the change

- **WHEN** an account saved before this change is shown
- **THEN** its avatars draw as before, apart from any bot that drew upstream's logo, and Glint is
  selected

#### Scenario: Unknown saved value

- **WHEN** the saved value is one this release does not know
- **THEN** it is treated as Glint
