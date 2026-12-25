# Design

## One component, one line upstream

`NurlingOverview` takes the Nurling and does its own reading. `bot-profile.tsx` only renders it. A
separate screen would avoid even that line, but every link to the Nurling screen would then need
changing, which touches more upstream files.

## Same task rules as web

`panelTasks` in `@rakazo/core/nurlings-board` already sorts tickets into Needs you, Working, Up next
and Resolved for the web panel. Mobile uses it, so both clients agree. Changes arrive through the
Board subscription the mobile Board uses, which runs only while the screen is focused.

## Recent work

Pages and artifacts are separate lists. Each is read with a limit of eight, merged by date and cut
to eight. A live page preview is a web view, so at most three are drawn; later pages show their page
icon.

## All tasks

The Board screen is fork-owned. It gains an optional Nurling in its address that sets the filter it
already has, instead of a second list screen.
