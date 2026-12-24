import type { TicketStatus } from "@rakazo/contracts";
import {
  TICKET_ICON_DISC_R,
  TICKET_ICON_MARK_WIDTH,
  TICKET_ICON_RAY,
  TICKET_ICON_RAYS,
  TICKET_ICON_RING,
  TICKET_ICON_SHAPES,
  TICKET_ICON_TURN_MS,
  ticketIcon,
} from "@rakazo/core/nurlings-board";
import { cn } from "@rakazo/ui-web";
import { useRef } from "react";
import "./TicketIcon.css";

const COLORS: Record<TicketStatus, string> = {
  todo: "text-muted-foreground",
  doing: "text-status-working",
  review: "text-warning",
  blocked: "text-destructive",
  done: "text-success",
  closed: "text-muted-foreground",
  archived: "text-muted-foreground",
};

/** A Board column's name on its own status colour. */
export const STATUS_TINTS: Record<TicketStatus, string> = {
  todo: "bg-muted-foreground/15",
  doing: "bg-status-working/15",
  review: "bg-warning/15",
  blocked: "bg-destructive/15",
  done: "bg-success/15",
  closed: "bg-muted-foreground/15",
  archived: "bg-muted-foreground/15",
};

/** The same colours under a whole column of cards. */
export const COLUMN_TINTS: Record<TicketStatus, string> = {
  todo: "bg-muted-foreground/8",
  doing: "bg-status-working/8",
  review: "bg-warning/8",
  blocked: "bg-destructive/8",
  done: "bg-success/8",
  closed: "bg-muted-foreground/8",
  archived: "bg-muted-foreground/8",
};

/**
 * Where a ticket stands. It turns while a Nurling is working on it. Beside its written status it is
 * decoration; `label` names it anywhere else.
 */
export function TicketIcon({
  status,
  working,
  label,
  className,
}: {
  status: TicketStatus;
  working?: boolean;
  label?: string;
  className?: string;
}) {
  const kind = ticketIcon(status, working);
  const first = useRef(status);
  const finished = status === "done" && first.current !== "done";
  const named = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  const frame = {
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    "data-ticket-icon": kind,
    ...named,
  } as const;
  if (kind === "working") {
    return (
      <svg
        {...frame}
        strokeWidth={1.7}
        strokeLinecap="round"
        style={{ animationDuration: `${TICKET_ICON_TURN_MS}ms` }}
        className={cn(
          "size-4 shrink-0 motion-safe:animate-[spin_1s_steps(10)_infinite]",
          COLORS.doing,
          className,
        )}
      >
        {TICKET_ICON_RAYS.map(({ angle, opacity }) => (
          <path
            key={angle}
            d={TICKET_ICON_RAY}
            opacity={opacity}
            transform={`rotate(${angle} 8 8)`}
          />
        ))}
      </svg>
    );
  }
  const { ring, disc, fill, mark } = TICKET_ICON_SHAPES[kind];
  return (
    <svg {...frame} className={cn("size-4 shrink-0", COLORS[kind], className)}>
      {ring ? (
        <circle
          cx={8}
          cy={8}
          r={TICKET_ICON_RING.r}
          strokeWidth={TICKET_ICON_RING.width}
          strokeDasharray={ring === "dashed" ? TICKET_ICON_RING.dash : undefined}
        />
      ) : null}
      {disc ? (
        <circle cx={8} cy={8} r={TICKET_ICON_DISC_R} fill="currentColor" stroke="none" />
      ) : null}
      {fill ? <path d={fill} fill="currentColor" stroke="none" /> : null}
      {mark ? (
        <path
          d={mark}
          strokeWidth={TICKET_ICON_MARK_WIDTH}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={finished ? 1 : undefined}
          strokeDasharray={finished ? 1 : undefined}
          className={cn(
            disc && "text-background",
            finished && "motion-safe:animate-[ticket-icon-tick_350ms_ease-out]",
          )}
        />
      ) : null}
    </svg>
  );
}
