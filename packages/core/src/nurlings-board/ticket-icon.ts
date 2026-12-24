import type { TicketStatus } from "@rakazo/contracts";
import { isTicketCompletedStatus } from "@rakazo/contracts";

/** A ticket's icon: its status, or that a Nurling is working on it right now. */
export type TicketIconKind = TicketStatus | "working";

/** Finished tickets keep their own icon while the run that finished them winds down. */
export function ticketIcon(status: TicketStatus, working = false): TicketIconKind {
  return working && !isTicketCompletedStatus(status) ? "working" : status;
}

type TicketIconShape = {
  ring?: "solid" | "dashed";
  /** A filled circle, with the mark cut out of it. */
  disc?: true;
  fill?: string;
  /** A stroked path. */
  mark?: string;
};

const TICK = "M5 8.3l2.1 2.1L11.1 6";

/** Each still icon on a 16 by 16 grid, so web and mobile draw the same one. */
export const TICKET_ICON_SHAPES: Record<TicketStatus, TicketIconShape> = {
  todo: { ring: "dashed" },
  doing: { ring: "solid", fill: "M8 8V4.25A3.75 3.75 0 0 1 8 11.75Z" },
  review: { ring: "solid", fill: "M8 8V4.25A3.75 3.75 0 1 1 4.43 6.84Z" },
  blocked: { ring: "solid", mark: "M8 4.8v3.7M8 11v.1" },
  done: { disc: true, mark: TICK },
  closed: { ring: "solid", mark: "M5.8 5.8l4.4 4.4M10.2 5.8l-4.4 4.4" },
  archived: { ring: "solid", mark: TICK },
};

export const TICKET_ICON_RING = { r: 6.25, width: 1.5, dash: "2.2 1.727" } as const;
export const TICKET_ICON_DISC_R = 7;
export const TICKET_ICON_MARK_WIDTH = 1.6;

/** The working icon: rays around the ring, brightest last, which turn one ray at a time. */
export const TICKET_ICON_RAYS = Array.from({ length: 10 }, (_, index) => ({
  angle: index * 36,
  opacity: Math.round((0.18 + (0.82 * index) / 9) * 100) / 100,
}));
export const TICKET_ICON_RAY = "M8 1.1v2.5";
export const TICKET_ICON_TURN_MS = 1_100;
