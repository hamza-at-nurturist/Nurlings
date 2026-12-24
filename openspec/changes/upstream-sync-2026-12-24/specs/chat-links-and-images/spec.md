## ADDED Requirements

### Requirement: Web images in replies wait for a tap

On web, desktop and mobile an image from another website in a reply SHALL NOT be requested until the
reader taps it or has turned on automatic loading in Settings, because its address can carry chat
content to another host. A saved choice SHALL win over the default.

#### Scenario: No saved choice

- **WHEN** a reply contains a web image and the reader never chose a setting
- **THEN** no request is made for the image until the reader taps it

#### Scenario: Automatic loading turned on

- **WHEN** the reader has turned on loading web images
- **THEN** the image loads with the reply
