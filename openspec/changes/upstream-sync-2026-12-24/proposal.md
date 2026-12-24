# Proposal

## Why

The fork is 1,048 upstream commits behind `elie222/rakazo` `main` (last synced base `50c5b36a5`,
Dec 17; target `c51c766c3`, Dec 24). They bring releases v0.34 to v0.41 plus 86 later commits: pages
that work as small apps on Lists, saved side chats, a product cart in chat, multi-select questions,
per-member mute, several signed-in accounts on mobile, routine replies in the owner's chat app, Space
events, Telegram Business, a large round of computer backup and restore fixes, faster first replies,
and security fixes. Staying close keeps the next merge cheap.

## What Changes

- Merge `upstream/main` at `c51c766c3` into `chore/upstream-sync-2026-12-24` (cut from `main` at
  `867ab6ee1`) with one merge commit. No squash, rebase, reset, cherry-pick or stash mid-merge.
- Take upstream for everything except what is ours: Nurlings branding through `@nurlings/brand`, the
  board, Glint | Flat avatars, billing off, self-update off, Coolify, `AGENTS.md`, OpenSpec, and the
  fork's CI guards and `publish-nurlings-images` workflow.
- **The Dec 21 avatar fix survives.** Upstream did not change `resolveBotAvatarSet` or its contract
  file. The migration `20270207160000_bot_avatar_set_logo_to_original` stays as is.
- **New optional features stay off** until the operator turns them on: Chrome session sync, Telegram
  Business mode, Code Mode, store billing, compressed and incremental computer backups.
- **Web images wait for a tap** (decision 1), unlike upstream's new default.
- **CRM becomes Lists** (decision 3). Our Board keeps its name and place.
- **CI:** upstream's image publish now runs every two hours; its new `check` job gets the same
  upstream-only guard as the other jobs.

### Commit counts

| Group                           | Commits                       |
| ------------------------------- | ----------------------------- |
| Total in `50c5b36a5..c51c766c3` | 1,048 non-merge (+ 26 merges) |
| Skipped whole                   | 6                             |
| Taken in part                   | 29                            |
| Taken whole                     | 1,013                         |

`commit-survey.md` lists every commit with its theme and tag.

### Taken

| Area               | Upstream change                                                                                                                                                                                                   | Fork notes                                                                     |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Chat               | Saved `/btw` side chats, product cart and order links, multi-select questions, mention chips, people told apart by color, Markdown in people's messages, reply diagnostics, plain tables, reopening the last chat | Diagnostics loses upstream's GitHub issue link and says Nurlings.              |
| Pages and Lists    | Pages that read and change lists, sharing with view or edit, pins in chat and sidebar, a reply shared as a page, bulk artifact delete                                                                             | `page-kit` text names Rakazo in 21 languages; rebranded.                       |
| Routines           | Run from the list, replies sent to the owner's chat app, one subscription model, Space events (`emit_event`), stuck routines marked failed                                                                        | Routines that ran only on the old bot events are paused by a migration.        |
| Messaging and mail | Telegram Business, Slack edits and files, shared iMessage features, owner-approved email recipients, Markdown email                                                                                               | Telegram Business is off by default.                                           |
| Voice and meetings | GPT Live 1.1 / 1.2 choice, live captions, Mac Live control, whether a bot speaks in internal or external meetings, CalDAV time fixes                                                                              | "Rakazo" in the standalone Live prompt and the Mac control panel is rebranded. |
| Computers          | Force restart, incremental and resumable backups, protection of unsaved disks, DigitalOcean on one token, save on Mac quit                                                                                        | Compression and incremental saves are off by default.                          |
| Models and speed   | Prompt cache reuse, fewer database trips before the first reply, sign-in expiry warnings, Opus 5.6 and Sonnet 5.6, Mistral 5, Gemini Helium                                                                       | One cache check must use our summary prefix (see design).                      |
| Organizations      | Member search and bulk invites, activity export, member usage and credit budgets, MCP servers limited to chosen Spaces                                                                                            | Credit budgets must do nothing without billing; checked in task 3.4.           |
| Memory             | Caura provider; optional note indexing in Caura and Honcho                                                                                                                                                        | Optional, set up per Space.                                                    |
| Mobile             | Several signed-in accounts, native toolbars, many state fixes                                                                                                                                                     | Native changes need a new app build.                                           |
| Self-hosting       | Setup-link account becomes server admin, switches for the release check and plugin registries, social sign-in without passwords, disk check before updates, native add-on check                                   | Release check stays off.                                                       |
| Security           | See below                                                                                                                                                                                                         | Taken whole.                                                                   |

### Skipped or kept off

| Item                                                                         | What we do                                                                             |
| ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Exact app (4 commits whole, 8 in part)                                       | Stays deleted.                                                                         |
| Website: footer link to upstream's consulting page, whole-Markdown responses | Skipped; both extend parts we removed or do not run. Two pure website fixes are taken. |
| Apple Watch (6 commits)                                                      | Sources merge unwired, as before.                                                      |
| Upstream's avatar packs, custom avatars, app icon picker                     | Stay hidden or deleted.                                                                |
| Self-hosted support prompt, GitHub star prompt                               | Stay out.                                                                              |
| Google Play and App Store billing                                            | Code comes in, inert without store settings.                                           |
| Upstream's edge image publish, production deploy                             | Upstream-only guards.                                                                  |
| Release check against upstream's GitHub                                      | Off.                                                                                   |
| Chrome session sync extension (`apps/chrome`)                                | In the tree, not published or branded while the feature is off (decision 2).           |

### Outside services, network calls and telemetry

- **New hosted vendors, all optional:** Caura (memory; the operator gives the address), Google Play
  and the App Store (purchase checks, only with store settings).
- **New download at image build:** the app image copies a pinned Deno binary by digest. CI downloads
  the same version with a checksum. Nothing uses it while Code Mode is off.
- **New browser requests:** upstream loads web images in replies without a tap (decision 1).
- **Existing calls that can now be switched off:** plugin registries on GitHub
  (`PLUGIN_REGISTRIES_ENABLED`) and the release check (`RELEASE_CHECK_ENABLED`).
- **Telemetry:** more timing, cache and funnel events on the existing opt-in path; no new
  destination. Run secrets are now removed from captured content.
- **Rakazo-owned infrastructure:** nothing we ship contacts it. The added links to upstream's GitHub
  issues and self-host docs are removed.
- **Workflows:** no new workflow file. One schedule goes from nightly to every two hours and is
  guarded.

### Security-relevant changes

- Taken: webhook credentials checked before the body is read, OIDC discovery blocks cross-origin
  redirects, voice key checks refuse redirects, WhatsApp API needs HTTPS, artifact reads and deletes
  check ids, prototype-key guards, hidden and right-to-left characters marked on approval cards,
  secrets redacted from telemetry, dependency updates, Node 26.15.1 or later on the 26 line.
- **Looser than before:** links open without a warning, web images load on their own (decision 1),
  commands sent to another machine over ssh skip the shared-desktop guard, integration reads that the
  provider vets run without asking, and owners can approve email recipients from chat.
- **Chrome session sync** copies signed-in cookies from a person's Chrome to the server (encrypted).
  It is the most sensitive addition (decision 2).

## Migrations

31 new, no `-- deferred` file among them. See `design.md` for order and live-database notes. Four
change what people already have:

- `pause_bot_event_only_routines` pauses routines whose only trigger was a bot event.
- `enable_notification_sounds` turns sounds on for every account, including ones that turned them off.
- `enable_bot_recipient_approvals` turns owner approval of email recipients on.
- `routine_subscriptions` copies routine triggers into the new column.

## Decisions for the maintainer

1. **Web images in chat.** Keep our tap-to-load (proposed) or take upstream's automatic loading. A
   web image address can carry chat content to any host as soon as the reply shows.
2. **Chrome session sync.** Keep it off and unbranded (proposed), or offer it, which means branding
   and publishing a Chrome extension that copies login sessions.
3. **"CRM" renamed to "Lists".** Take the new name (proposed) or keep CRM.
4. **New defaults.** Take upstream's (proposed): notification sounds on for everyone, new Nurlings
   answer in short messages, links open without a warning. Each can be changed in Settings.
5. **Telegram Business.** Leave it off everywhere (proposed) or turn it on for a chosen server. It
   lets a Nurling answer customers on a connected business account.

## Risks

1. **Size.** 116 conflicts: 42 Exact deletes, 21 catalogs (merged by script), about 50 small ones. The
   danger is in files that merge cleanly but are wrong; `design.md` lists the known ones.
2. **Computer backups.** About 150 commits rewrite saving and restoring. Back up the database and the
   data volumes before the first deploy.
3. **Existing accounts change** through the data migrations above. They cannot be rolled back by
   redeploying the old image.
4. **Brand.** New product text sits in places the catalog does not cover (`page-kit`, native Mac code,
   server text). `brand:check` does not see all of it.
5. **New CI checks** (cross-client duplicates, hand-written "latest" counters) also read our board.
6. **Not a release.** No tag is created or pushed.

## Impact

- Specs: `board-tickets`, `ci-pipeline`, `coolify-deployment`, `external-links`, and a new
  `chat-links-and-images`.
- Internal on purpose, to keep merges small: `@rakazo/*` names, `RAKAZO_*` keys, the `RakazoPartialTab`
  native module and the unshipped extension.
- Most of the change is upstream code.
