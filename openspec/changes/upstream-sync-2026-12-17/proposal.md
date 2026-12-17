# Proposal

## Why

The fork is 1,231 upstream commits behind `elie222/rakazo` `main` (last synced base `2bea28f1b`,
Dec 5; target `50c5b36a5`, Dec 17). They bring releases v0.21 to v0.33: workspace apps (Mail,
Calendar, CRM collections, sidebar page pins, a New create menu), live voice calls and bots that
phone people, meeting bots that join from a calendar or record in person, Point and Ask on desktop,
iPhone Home Screen widgets, more messaging channels (Linq WhatsApp, iMessage, RCS, SMS) with a
messaging setup screen, organization controls (per-bot access and roles, email domains, guests,
Space policies, MCP tool limits, a unified inbox), script-backed skills, sandboxed tool scripts,
MCP presets and accounts, four new UI languages, and many security patches and fixes. Staying close
keeps the next merge cheap.

## What Changes

- Merge `upstream/main` at `50c5b36a5` into `chore/upstream-sync-2026-12-17` (cut from `main` at
  `4c08db2ac`) with one merge commit. No squash, rebase, reset, cherry-pick or stash mid-merge.
- Take upstream for everything except what is ours: Nurlings branding through `@nurlings/brand`,
  the board, Glint | Flat avatars, billing off, self-update off, Coolify, `AGENTS.md`, OpenSpec,
  and the fork's CI guards and `publish-nurlings-images` workflow.
- **Board in the app rail:** upstream turned its rail into a general workspace app rail and renamed
  its board to Tasks. Our board stays the `board` workspace app at `/app/board`, rendered by our
  `BoardView`, labelled Board, first after Chats. Mail, Calendar and CRM come in as opt-in Labs. On
  mobile the board entry in the new workspace menu opens `/nurlings/board`. See `design.md`.
- **Board live updates:** upstream removed the dedicated board stream (`boards.subscribe`,
  `BoardEvent`) that our web and mobile board follow. Our board moves to the shared space-change
  signal, as planned in the Dec 5 sync.
- **Board and per-bot access:** @-mention suggestions, mention wakes and owner choices follow
  upstream's new per-bot access, so a user cannot call in a Nurling they cannot use.
- **Self-update stays off:** upstream's admin update button and its updater-on-by-default installer
  change come in, but the fork's self-update flag keeps them off, as the `external-links` and
  `coolify-deployment` specs require.
- **Billing stays off:** seat billing, onboarding checkout and starter credits come in as code and
  stay inert without Stripe settings.
- **CI:** the new nightly image publish and weekly disposable-domain refresh run only in
  `elie222/rakazo`.

### Commit counts

| Group                                                                      | Commits                    |
| -------------------------------------------------------------------------- | -------------------------- |
| Total in `2bea28f1b..50c5b36a5`                                            | 1,231 (1,105 + 126 merges) |
| Skipped whole (website and Apple Watch only)                               | 12                         |
| Taken in part (their Exact, Watch, website or changelog slice is left out) | 56                         |
| Taken whole                                                                | 1,037                      |

The 12 skipped: 10 `apps/www` marketing commits (footer, homepage, FAQ, docs list, changelog page,
status link, card grid) and 2 Apple Watch call commits. Two website commits are pure fixes and are
taken: a 404 for an unknown download platform (`5da453cd7`) and the app theme no longer overriding
the site colours (`ff83a0437`). No commit touches only `apps/exact`; 22 touch it among other files,
and their Exact files stay deleted.

### Taken

| Area                 | Upstream change                                                                                                           | Fork notes                                                            |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Releases v0.21–v0.33 | Version bumps                                                                                                             | `CHANGELOG.md` stays ours.                                            |
| Workspace apps       | App rail, sidebar page pins, Collections (CRM lists, records, board view), Calendar, Bot Mail, New menu, empty states     | Opt-in Labs; our board keeps its place (see design).                  |
| Voice                | GPT Live, Gemini Live, xAI, self-hosted Realtime; bots call the user and phone businesses                                 | Rebrand any "Rakazo" in call copy and caller names.                   |
| Meetings             | Calendar auto-join, CalDAV, in-person recording                                                                           | Two new strings name the product; rebranded.                          |
| Desktop / mobile     | Point and Ask, iPhone Home Screen widgets                                                                                 | Tray, permission and widget copy rebranded.                           |
| Messaging            | Linq WhatsApp/iMessage/RCS/SMS, DB-backed setup UI, per-channel Slack bots, routines from any chat app, delivery receipts | Our Messaging settings and link codes keep working on the new screen. |
| Organizations        | Per-bot access and roles, email domains, guests, Space policies, MCP tool limits, unified inbox                           | Board mentions and owners follow bot access.                          |
| Skills and tools     | Script-backed skills, skills.sh, sandboxed tool scripts, MCP presets, Device Flow, several MCP accounts                   | Taken.                                                                |
| Self-hosting         | Admin setup, Vaultwarden, local CLI models, Compose log limits, Postgres wait, API stop grace                             | Update button and updater default stay off (decision 3).              |
| Languages            | Arabic, Indonesian, Italian, Ukrainian                                                                                    | Brand check covers every locale.                                      |
| Security             | Dependency and code security patches                                                                                      | Taken.                                                                |
| Live-flow tests      | New flows in `packages/testkit`                                                                                           | Taken.                                                                |

### Skipped or kept off

| Item                                                                                                   | What we do                                                                            |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| Exact app (`apps/exact`), `release-exact.yml`                                                          | Stay deleted.                                                                         |
| Apple Watch (watch calls, complications, watch key)                                                    | Native sources come in unwired, as before; the server route is inert without a watch. |
| App store, footer, marketplace, Creators, affiliate, managed-hosting links; rakazo.com agent discovery | `apps/www` stays ours except the two fixes above.                                     |
| Tailscale deploy changes                                                                               | Not added to our compose files.                                                       |
| Snap / winget, npm CLI publish, nightly multi-arch images                                              | Upstream-only.                                                                        |
| Review bot config (Greptile, CodeRabbit, Qodo)                                                         | Config files follow upstream; the review workflow stays upstream-only.                |
| Upstream avatar packs chooser, mascot accessories, style previews                                      | Hidden; Glint \| Flat stays the only style setting.                                   |
| Seat billing, onboarding checkout, starter credits                                                     | Inert without Stripe settings.                                                        |

## Migrations

84 new migrations. All are additive or safe for the previous release:

- New tables and columns (phone lines, space policies, sidebar pins, collections, bot mail labels,
  memory suggestions, dev sandboxes, org and user flags, routine fields, and more). New `NOT NULL`
  columns all have defaults.
- Indexes built `CONCURRENTLY` and constraints added `NOT VALID` then validated in their own
  migrations.
- Two checks are widened (`threads_owner_chk`, `computers_scope_check`) by dropping and re-adding
  them as `NOT VALID`; the previous release's rows still pass.
- One relaxes `NOT NULL` (`feedback_report` run context). Two backfill new columns
  (`bot_mail`, `computer_host_enabled_at`). Several add or recreate triggers.
- **Deferred (`-- deferred` first line):** `20270119000001_retire_messaging_identity_bot_key`,
  `20270121000006_taught_skills_bot_recording_key_drop` (two indexes),
  `20270204130100_phone_call_wake_index`. Index drops only; they apply on the deploy after next.

**Ordering.** Our latest fork migration is `20261231090000_user_bot_avatar_finish`; the newest
migration on `main` is upstream's `20270114120000_routine_event_contains`. 82 new migrations sort
after both. Two sort earlier, between existing ones: `20261209131000_space_keys_master_key_id_index_concurrent`
and `20261210180000_bot_template_shares`. Prisma's deploy applies any unapplied migration, and
upstream shipped these two the same way, so they apply on the next deploy. The full chain is tested
on an empty Postgres and on one already migrated to `main`.

## Decisions for the maintainer

Approved with all four proposed answers: "Board", first after Chats, self-update off, and the
archive PR covering the 11-27, 12-05 and 12-17 changes.

1. **Board name in the rail.** Keep "Board" (proposed, matches our specs and the mobile Board
   button) or take upstream's "Tasks".
2. **Board position in the rail.** First after Chats (proposed) or upstream's order: Mail,
   Calendar, Tasks, CRM.
3. **Server update button.** Take its code but keep self-update off, so the button reports that
   self-update is switched off (proposed, required by the `external-links` spec: a client server
   must never be replaced by an upstream build), or allow it to run.
4. **Archive PR.** `avatar-picker-glint-flat` was already archived in #128, and the Dec 5 change
   is still open. Proposed: the archive PR takes `upstream-sync-2026-11-27`,
   `upstream-sync-2026-12-05` and this change.

## Risks

1. **Size.** About 208 files conflict: 49 Exact deletes, 17 translation catalogs, 8 website files
   and about 134 real conflicts, mostly settings, avatars, mobile inbox, run assembly, messaging and
   the Compose files.
2. **Board live updates.** Moving our web and mobile board off the removed stream onto the shared
   space-change signal could miss updates if done wrong. Covered by unit tests and the board e2e.
3. **Board and new access rules.** Per-bot access and private per-member chats change who can use a
   Nurling. Mentions, owner wakes and date reminders must not reach a Nurling the user cannot use.
4. **Billing.** A lot of new billing code (seats, checkout, starter credits). It must stay inert
   with no Stripe settings; the billing-paywall e2e and settings are checked.
5. **Brand.** 17 new English strings name Rakazo, plus Point and Ask, widget, voice and email copy
   and four new locales. `pnpm brand:check` and `--built` must pass.
6. **Native surfaces.** Point and Ask, iPhone widgets and the Watch code cannot be run here; they
   are checked by reading code and by CI.
7. **Environment.** `TICKET_BOARD_ENABLED=true` must stay set on the test server. New env keys
   (voice providers, Linq, CalDAV, Vaultwarden and others) are optional and go into the Coolify
   compose file and its test.
8. **Not a release.** No tag is created or pushed.

## Impact

- Specs: `board-tickets` (rail entry, live updates, bot access), `mobile-board` (workspace menu
  entry, live updates), `ci-pipeline` (new upstream-only jobs), `coolify-deployment` (billing off
  covers the new billing features).
- Most of the change is upstream code.
