# Proposal

## Why

A task's stage is a small coloured dot. The dots look alike without colour, and nothing in the mark
says whether a Nurling is working on the task right now. A task linked in chat has no mark at all, so
you have to open it to learn where it stands.

## What Changes

One round icon per stage replaces the dot everywhere a task's status shows:

| Stage                          | Icon                                    |
| ------------------------------ | --------------------------------------- |
| To do                          | Dashed ring                             |
| In progress                    | Half-filled ring                        |
| In progress, Nurling working   | Ring of dashes with a light going round |
| In review                      | Mostly filled ring                      |
| Blocked                        | Ring with an exclamation mark           |
| Done                           | Filled circle with a tick               |
| Won't do                       | Ring with a cross                       |
| Closed                         | Ring with a tick                        |

- **Movement means one thing:** a Nurling has an active run for an open task, whatever its stage. When
  an icon on screen turns to Done, its tick draws once on web. With reduced motion nothing moves.
- **Where:** Board column headings, cards, the list and the stage menus; the ticket window; the tasks
  in a Nurling's panel; status changes in a ticket's activity; and links to a task in chat, on web,
  desktop and mobile.
- **Column headings** put the icon and name in a label tinted with the stage's colour.
- **Links in chat** show the task's current stage, not its stage when the message was sent. A link to
  a task the Board does not list, such as an archived one, stays a plain link. In the mobile app's
  chat the icon for work is a still picture, because native text cannot animate one.

## Out of scope

- A percentage or step count. Nothing stores a task's steps, so the fill shows the stage only.
- New stages, or custom stage colours.

## Impact

- **Upstream mergeability:** the icon and its use in chat live in fork-owned files. Upstream files
  get small hooks: `markdown.web.tsx`, `markdown-link-prompt.tsx` and `native/native-markdown.tsx` in
  `packages/chat-ui/src`, and each app's chat provider.
- **No backend change:** the ticket list already returns the stage and the working Nurling.
- **No new copy and no new dependency.** Icons beside a written stage are hidden from screen readers;
  elsewhere they are named with the existing stage names.
