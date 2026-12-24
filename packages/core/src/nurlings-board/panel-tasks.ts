import type { TicketListItem } from "@rakazo/contracts";
import { isTicketCompletedStatus } from "@rakazo/contracts";

export type PanelTasks = {
  needsYou: TicketListItem[];
  working: TicketListItem[];
  upNext: TicketListItem[];
  resolved: TicketListItem[];
};

export type PanelTaskGroup = keyof PanelTasks;

function groupOf(ticket: TicketListItem): PanelTaskGroup {
  // Finished wins: an old question on a ticket that is done no longer waits on anyone.
  if (isTicketCompletedStatus(ticket.status)) return "resolved";
  if (ticket.needsUser || ticket.status === "review" || ticket.status === "blocked")
    return "needsYou";
  return ticket.status === "doing" ? "working" : "upNext";
}

/** A Nurling's tickets as its panel shows them: each in one group, in list order inside it. */
export function panelTasks(tickets: readonly TicketListItem[]): PanelTasks {
  const groups: PanelTasks = { needsYou: [], working: [], upNext: [], resolved: [] };
  for (const ticket of tickets) if (!ticket.archivedAt) groups[groupOf(ticket)].push(ticket);
  return groups;
}

/** The tickets either side of one, in the order the panel lists them. */
export function taskNeighbours(
  groups: PanelTasks,
  id: string,
): { previous: string | null; next: string | null } {
  const order = [...groups.needsYou, ...groups.working, ...groups.upNext, ...groups.resolved];
  const index = order.findIndex((ticket) => ticket.id === id);
  if (index < 0) return { previous: null, next: null };
  return { previous: order[index - 1]?.id ?? null, next: order[index + 1]?.id ?? null };
}
