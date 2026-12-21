# Proposal

## Why

A Nurling that Chief creates draws upstream's logo avatar (the ghost on a plate) instead of one of
our organic bodies.

- Chief's `spawn_bot` tool creates the bot without an icon set, so the bot takes its owner's
  default, `users.botAvatarSet`.
- An account can still hold `rakazo` there: the account migration of Nov 23 picked it for accounts
  whose bots mostly stored it, and the old "Nurling style" control saved it before Glint and Flat
  replaced that control. A bot made with no shape picked is then stored with `bots.avatarSet =
  'rakazo'`.
- Web, mobile and notification renderers draw the logo for any `rakazo` bot without a picked shape.
  The spec already says a stored `rakazo` set SHALL resolve to the original shapes; nothing enforced
  it.

## What Changes

- **Stored data.** A data-only migration moves every stored `rakazo` value to `organic`: the account
  default (`user.botAvatarSet`) and each bot (`bots.avatarSet`). Bots that already draw a body keep
  it; a bot that drew the logo, such as one Chief created, now draws the organic body its id picks,
  in its own colour. Pins are left as they are.
- **No way back in.** `resolveBotAvatarSet` reads a stored or sent `rakazo` as `organic`. Bot
  creation reads the account default through it, the API returns sets through it, and the pickers
  read them through it, so a value an older installed app saves still cannot give a new bot, or the
  pickers, the logo set.
- **Unchanged.** The logo renderers, the `rakazo` enum value and upstream's tests of the logo stay,
  so upstream merges stay small. The create dialog, the 14 bodies, the picker and the API contract
  are unchanged.

What stays internal on purpose: the `rakazo` identifiers and the logo code are upstream's and keep
their names. No Rakazo-owned infrastructure is contacted.

## Impact

- Capability: `user-facing-branding` (the logo icon set requirement gains scenarios for bots made
  by another Nurling and for bots already stored on the logo set; "Existing avatar choices survive"
  no longer promises that a stored logo set keeps drawing the logo).
- Database: one data-only migration. The previous release reads `organic` like any other value, so
  it is safe while both run. It cannot be undone by data, and does not need to be: this build never
  offers the logo set.
- Copy: none.
