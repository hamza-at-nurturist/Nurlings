# Proposal

## Why

The fork is 739 upstream commits behind `elie222/rakazo` `main` (last synced base `01e7ea040`, Nov 27;
upstream head `2bea28f1b`, Dec 5). About 215 of them are the "Exact" native alpha app, which we do
not take. The rest bring releases v0.17 to v0.20: a first-account setup link for self-hosters, chat
Markdown export, pinned messages, `.log` attachments, multi-bot export and import as one zip,
memory fixes, per-tool MCP approval, Executor approvals per action, routine event triggers, opt-in
web search providers (Brave, Exa, Octen, SearXNG), exe.dev computers, Space transfer and pause,
diagnostics and worker health, dependency security patches, one settings layout across every
screen (#7648), and ticket archive and restore. Staying close keeps the next merge cheap.

## What Changes

- Merge `upstream/main` at `2bea28f1b` into `chore/upstream-sync-2026-12-05` (cut from `main` at
  `2a2bdd6`) with a merge commit. No squash, rebase, cherry-pick or stash mid-merge.
- Take upstream for everything except what is ours: Nurlings branding through `@nurlings/brand`,
  the board feature, Glint | Flat avatars, billing off, Coolify, `AGENTS.md`, OpenSpec, and the
  fork's CI guards and `publish-nurlings-images` workflow. Same rules as the Nov 27 sync.
- **Board:** take upstream's ticket archive and restore (the `archivedAt` column, `archived` on
  `tickets/update` and `ticket_update`, `scope` on the ticket list, restore wakes the owner) and put
  it on top of our board: an Archive action on the ticket and card, an Archived view, and archived
  tickets kept out of column counts, start/heads-up/overdue reminders and mention wakes. Upstream's
  wider ticket dialog and its board page changes land in the inactive `UpstreamBoardPage`; our
  two-pane modal stays. See `design.md`.
- **CI:** the new `publish-cli` workflow (publishes upstream's npm package) runs only in
  `elie222/rakazo`.

### Taken

| Area                            | Upstream change                                                                                            | Fork notes                                                                          |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Releases v0.17 to v0.20         | Version bumps, changelog                                                                                   | `CHANGELOG.md` stays ours; versions follow upstream.                                |
| Self-hosting                    | First account from a setup link, admins told when the server is weeks behind                               | New env keys go into the Coolify compose file and its test.                         |
| Chat                            | Markdown export, pinned messages, `.log`/EPUB/MP4 attachments, LaTeX, product cards, stacked reply quotes  | Taken.                                                                              |
| Bots                            | Export several bots as one `.zip` and import it, import from an export, run a model on a chosen connection | Any "Rakazo export" wording is rebranded.                                           |
| Memory                          | Condensing, dedup notice, standing rules moved to instructions, a self-hosted memory limit                 | Our ticket-ref tagging of saved notes is kept on the new memory code.               |
| Approvals and MCP               | Per-tool MCP approval, Executor approvals per action, MCP OAuth for clients, admin default OAuth client    | Taken.                                                                              |
| Routines                        | Event triggers that start only on named events, MCP event watches, partial prompt edits                    | Taken.                                                                              |
| Web search                      | Opt-in Brave, Exa, Octen, SearXNG; providers tried in order                                                | Taken; optional and behind the existing provider seam.                              |
| Computers                       | exe.dev, DigitalOcean, own sandbox account, account-level size, Debian 13 image                            | Taken.                                                                              |
| Spaces                          | Transfer between installs, rehearsal, pause and resume                                                     | Taken.                                                                              |
| Operations                      | Diagnostics report, worker health, troubleshooting docs, memory per process, rolling deploys               | Taken (docs are rebranded where they name the product).                             |
| Security                        | ws, minimatch, tar, Vite, cross-spawn, engine.io patches; ZIP64 and path checks                            | Taken.                                                                              |
| Settings (#7648 and follow-ups) | One set of row, header and control patterns; account-level Settings dialog; save toasts                    | Our Glint \| Flat row, Messaging and board setting are moved onto the new patterns. |
| Live-flow tests                 | New flows in `packages/testkit`                                                                            | Taken.                                                                              |

### Skipped or kept off

| Item                                                                                  | What we do                                                                                                                                                             |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "Exact" native alpha (`apps/exact`, ~215 commits) and `release-exact.yml`             | Removed in the merge commit.                                                                                                                                           |
| Apple Watch commands (watch chat, Action button)                                      | Sources come in but stay unwired, as in the Nov 27 sync.                                                                                                               |
| Site footer: app store badges, marketplace and Creators links, blog link              | `apps/www` stays as on `main`.                                                                                                                                         |
| Managed-hosting checkout link, affiliate links                                        | `apps/www` stays ours; the affiliate attribution change in `packages/core` is kept inert.                                                                              |
| rakazo.com agent discovery (`.well-known`, middleware)                                | `apps/www` stays ours; the API's OpenAPI description is taken without upstream URLs.                                                                                   |
| Tailscale (self-host Compose profile, post-quantum deploy client)                     | The Tailscale service and env keys are left out of the compose files; the production deploy job stays upstream-only.                                                   |
| Snap Store and winget publishing                                                      | `release-desktop.yml` stays ours; the snap config is not added.                                                                                                        |
| Upstream's avatar style options (picture-set button in Settings, avatar grid changes) | Glint \| Flat (`botAvatarFinish`) stays the only style setting; the avatar studio keeps our look. The picture-set backend tools come in unused by the settings screen. |

## Risks

1. **32 new migrations.** All add tables, columns, indexes or triggers. Three are `-- deferred` index
   drops (`usage_records_spaceId_userId_createdAt_idx`, `bot_mcp_servers_botId_serverId_key`,
   `messages_history_search_steps_idx`) that apply on the deploy after next. Several recreate
   triggers (`DROP TRIGGER` then `CREATE`), which the previous release tolerates. Every new
   migration sorts after our last one (`20261231090000_user_bot_avatar_finish`). They are applied
   to an empty Postgres before the PR opens.
2. **Settings layout (#7648)** touches every settings screen, including the ones we changed.
   Test Glint | Flat, Messaging and the board toggle on the test server.
3. **Board live updates.** Upstream now signals board changes on the shared space-change stream and
   keeps the dedicated board stream as a compatibility shim. Our board still follows the dedicated
   stream; when upstream removes the shim, our board must move to the shared signal.
4. **Environment.** `TICKET_BOARD_ENABLED=true` must stay set on the test server. New env keys
   (first-account setup, web search providers, exe.dev and others) are optional.
5. **Not a release.** No tag is created or pushed.

## Impact

- Specs: `board-tickets` (archive and restore), `ci-pipeline` (the CLI publish job).
- Most of the change is upstream code.
