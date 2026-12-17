## MODIFIED Requirements

### Requirement: Billing stays off unless the operator configures it

The compose file SHALL NOT give the API a default for any Stripe setting, so a deployment shows no
paywall, plan, upgrade button, credit meter, onboarding checkout, starter credit offer or seat
charge, and enforces no credit limit or computer allowance, until the operator sets the Stripe
variables.

#### Scenario: A client server with no Stripe settings

- **WHEN** the stack runs without Stripe variables
- **THEN** the app reports billing disabled and nothing in it is gated on credits

#### Scenario: Onboarding without billing

- **WHEN** a new account finishes onboarding on a server without Stripe variables
- **THEN** it is offered no credits, plan or checkout, and connects its own model as before

#### Scenario: Adding a member without billing

- **WHEN** an owner invites a member on a server without Stripe variables
- **THEN** no seat change is queued or charged
