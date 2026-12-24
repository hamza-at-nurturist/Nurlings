# Proposal

## Why

The expand button in a Nurling's settings panel no longer matches the buttons beside it. Upstream
restyled the panel's top row to 36px round glass buttons (More actions, Close). Our expand button
is fork code, so the restyle missed it: it is still a small borderless icon.

## What Changes

- The expand button uses the same style as its neighbours: `variant="floating"`, `size="icon-lg"`,
  an 18px icon with a 1.75 stroke.
- The gap between expand and close matches the gap between More actions and expand (8px).

No change to what the button does, its accessible names, or where it is hidden.

## Out of scope

- Behaviour, Escape handling and the expanded layout.
- Mobile, which has no such button.

## Impact

- `apps/web/src/pages/shell/bot-panel-expand.tsx`, a fork-owned file.
- One class in upstream's `bot-panel.tsx` (`gap-1` to `gap-2` on the row that holds the button).
- No new copy, contract, backend or network change. Nothing contacts Rakazo infrastructure.
