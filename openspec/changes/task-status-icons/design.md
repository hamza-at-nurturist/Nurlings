# Design

## Decisions

- **One geometry, two renderers.** The shapes and which icon a ticket gets live in
  `packages/core/src/nurlings-board/`. Web draws them as SVG, mobile with `react-native-svg`.
- **Colours are the existing tokens:** `statusWorking`, `warning`, `destructive`, `success` and
  `mutedForeground`. Today "In progress" is ink on web and blue on mobile; both become blue.
- **Working comes from `workingBotId`**, which the ticket list already returns. It counts a queued
  run, so the icon starts moving as soon as the work is accepted.
- **Chat links read the ticket list through the shared query cache.** Many links to tasks make one
  request, and a chat without task links makes none. It refetches while a linked task is being worked
  on, at the panel's existing interval, and stops when none is.
- **Movement is CSS on web and Reanimated on mobile**, one rotation in ten steps.
- **Mobile chat draws pictures.** Native text takes a picture and a tint before a link, not a view, so
  the shapes are also kept as small images. Swapping them to animate would lay the text out again.

## Risks

- `markdown.web.tsx` is at the file size limit, so the hook replaces lines rather than adding them.
- Many cards moving at once: the Board shows only the tasks with an active run moving, and the
  animation does not cause layout.
