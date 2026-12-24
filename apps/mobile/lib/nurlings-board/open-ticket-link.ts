import { linkedTicketId } from "@rakazo/core/nurlings-board";
import { router } from "expo-router";
import { NURLINGS_TICKET_PATH } from "./routes";

/** Opens a chat's ticket link on the ticket screen. False when the link is something else. */
export function openTicketLink(href: string): boolean {
  const ticketId = linkedTicketId(href);
  if (!ticketId) return false;
  router.push({ pathname: NURLINGS_TICKET_PATH, params: { ticketId } });
  return true;
}
