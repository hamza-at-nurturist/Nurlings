# Design

## Files that merge cleanly but would be wrong

Git reports no conflict for these. Each needs a hand edit in the merge.

| File                                                                                                 | Problem                                                                                                                                                       | Edit                                                 |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `packages/adapters/src/runtime/context/turn-cache.ts`                                                | `hasSummary` looks for upstream's `COMPACTED_LEAD`, but our summaries start with the branded prefix, so prompt cache reuse would misread every compacted chat | Use `isCompactedSummaryText`                         |
| `packages/core/src/avatars/avatar-tool.ts`                                                           | Maps `skill_create` and `skill_update`, which upstream replaced with `skill_manage`                                                                           | Map `skill_manage` to `write`                        |
| `apps/web/src/pages/shell/composer/diagnose-reply.tsx`, `apps/mobile/lib/thread/send/thread-send.ts` | Import `FEEDBACK_ISSUE_URL`, which we removed, to link upstream's issue tracker                                                                               | Drop the import and the issue link; keep Copy report |
| `packages/db/src/runs/run-diagnostics.ts`                                                            | The report starts with "Rakazo"                                                                                                                               | Use `brand.name`                                     |
| `packages/page-kit/src/kit/locales/*.ts`                                                             | `listElsewhere` names Rakazo in 21 languages                                                                                                                  | Rebrand once in `labels.ts`, not in each file        |
| `packages/adapters/src/memory/memory-provider-descriptor.ts`                                         | A setting description names Rakazo                                                                                                                            | Use `brand.name`                                     |
| `packages/adapters/src/calls/live-voice-bridge.ts`                                                   | The standalone Live assistant calls itself Rakazo                                                                                                             | Use `brand.name`, since people hear it               |
| `apps/desktop/native/point/ControlPanel.swift`                                                       | The panel title names Rakazo                                                                                                                                  | Wording without a product name                       |
| `apps/mobile/app/paywall.tsx`                                                                        | The new shared Terms and Privacy row uses upstream's privacy address (the screen only shows with billing on)                                                  | Use `brand.urls.site`, as before                     |
| `apps/mobile/lib/api/server-menu.ts`                                                                 | Returns "Rakazo" for the default server                                                                                                                       | Use `brand.name`                                     |
| `.github/workflows/publish-server-image.yml`                                                         | The new `check` job has no upstream guard                                                                                                                     | Add it                                               |

`brand:check` should also learn `run-diagnostics.ts`, `live-voice-bridge.ts`,
`memory-provider-descriptor.ts` and the `page-kit` labels, so the next sync catches them.

## The Dec 21 avatar fix

`packages/contracts/src/bots/bot-avatar.ts` is untouched upstream. Upstream did split bot saving out
of `apps/api/src/routes/bots.ts` into `bot-update-data.ts` and `bot-update-access.ts`; our
`resolveBotAvatarSet` calls in `bots.ts`, `shared.ts` and `bot-repository.ts` are all still there in a
trial merge. New bot creation also reads the account's `shortReplies` in the same query as the icon
set. The tests from that fix must pass unchanged. Settings and pickers keep Glint | Flat; upstream's
pack picker conflicts resolve to ours.

Upstream also draws a working avatar 30 times a second instead of every frame. That code sits in the
renderer we replaced with `organic-avatar.tsx`, so it is not taken here. It is worth its own change.

## Chief's first conversation

Upstream ended the `first-bot-reply-mode` test and now takes the reply style from the account's
`shortReplies`. Our `first-bot.ts` drops the `replyMode` line and the `Experiments` import and keeps
the brand blob color. Upstream's orange Chief is not taken.

## Board, Lists and Labs

- Our Board keeps its label, place, route and mobile screen. No upstream commit touched ticket code.
- Upstream moved Lab names into a shared `labCopy()`. Our board description moves there, and both
  settings screens use upstream's version. The "Short texts" Lab is gone; it became an account setting.
- Upstream's `collections` app is now labelled "Lists" (decision 3). Its own board view for records is
  separate from ours.
- `handoff_to_bot` and `post_to_group` became `message_group`. Upstream maps the old names, so saved
  tool choices keep working. Mentions and wakes on tickets do not use them; the ticket tests confirm it.

## Optional features and environment

New optional keys go into `deploy/coolify/docker-compose.yml` with no default, so each is off:
`BROWSER_SYNC_ENABLED`, `CODE_MODE_BOT_IDS`, `TELEGRAM_BUSINESS_MODE`, `HOME_STORAGE_COMPRESSION`,
`HOME_STORAGE_INCREMENTAL`, `DB_POOL_IDLE_MS`, `RAKAZO_REPLAYED_TOOL_TEXT_BUDGET_BYTES`,
`APNS_VOIP_ADDITIONAL_BUNDLE_IDS`, `AUTH_SOCIAL_ENABLED`, `STORE_BILLING_CONFIG`,
`APP_STORE_BILLING_CONFIG`, `PLUGIN_REGISTRIES_ENABLED`, `RELEASE_CHECK_ENABLED`,
`PASSKEY_ANDROID_PACKAGE`.

- `PASSKEY_ANDROID_PACKAGE` defaults to upstream's app id in code. Ours defaults to
  `brand.native.bundleId`, which replaces our constant in `app-association.ts`.
- `RAKAZO_DEPLOYED_MIGRATIONS` is not added. An empty value holds back every deferred migration, and
  Coolify cannot fill it in. The migrate step keeps its hold-back-one-run behaviour. If the compose
  test asks for the key, list it as an exception.
- The release check stays off in code (`revision: undefined`), whatever the variable says.
- Turning on compressed or incremental backups is one-way in practice: every reader must be upgraded
  first. Not part of this change.

## Migrations

**Order.** 27 of the 31 sort after our newest one (`20270207160000`). Four sort before it, between
ones already applied: `20270203000000_message_cart`, `20270203000001_message_cart_idx_concurrent`,
`20270205000000_member_credit_budget` and `20270207150000_store_billing`. Prisma applies any unapplied
migration, and none of the four depends on ours. Some share a timestamp
(`20270207150000`, `20270226000000`, `20270310000000`); the full names differ, so order is by name.

**On a live database with the previous release running:**

- Nothing is dropped. New `NOT NULL` columns have defaults.
- `side_chats` replaces two checks on `threads` as `NOT VALID` and builds an ordinary index, so writes
  to `threads` wait while it builds. The `messages` index is built concurrently.
- The migrate step uses a 5 second lock wait. On a busy server it fails cleanly and can be run again.
- Upstream now stops when an earlier concurrent index build was left invalid. Repair or drop that
  index, then retry.
- Routines saved by the old release during the overlap keep working: the new release still reads the
  old columns.
- Going back to the previous image after the deploy works, but the four data changes stay, and side
  chats made meanwhile are unknown to it.

**Held-back files from the last sync.** `20270119000001`, `20270121000006` and `20270204130100` drop
indexes. A server that already ran the Dec 17 sync once applies them on this deploy; others hold them
back once more.

## Skipped areas

- `apps/exact`: delete all 44 files the merge brings back, including new ones Git does not flag.
- `apps/www`: keep our footer, middleware and docs list; `agent-integration.ts` stays deleted. The
  product demo and docs description fixes merge on their own.
- `apps/chrome` stays in the tree so later merges are clean. Nothing builds or publishes it.

## Merge notes

- Web images load automatically and the Chrome extension is branded, as the maintainer chose.
- The desktop app keeps the fork's own version number.
- The compatibility-shim check skips upstream's version numbers, which are ahead of the fork's.
- Two cross-client matches on board and inbox state were added to the duplication baseline.
- Seven tests fail in the sandbox used for the merge, the same seven as on untouched upstream there.
- Not run locally: web and desktop end-to-end tests, the image build, the phone app, prompt evals.
