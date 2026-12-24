const TICKET_PATH = "/app/board";

/** Where a ticket opens in the web app. The apps recognise it and open the ticket in place. */
export function ticketPath(ticketId: string): string {
  return `${TICKET_PATH}?ticket=${encodeURIComponent(ticketId)}`;
}

/** The ticket a `ticketPath` link names, if this link is one. */
export function linkedTicketId(href: string): string | undefined {
  const [path, query] = href.split("#")[0]!.split("?");
  if (path !== TICKET_PATH || !query) return undefined;
  return new URLSearchParams(query).get("ticket") || undefined;
}
