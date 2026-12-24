import type { ListTicketsOutput } from "@rakazo/contracts";
import { useQuery } from "@tanstack/react-query";
import { useSpaceQueries } from "../../../lib/query/query";
import { useTicketStatusLabels } from "../../../pages/space/ticket-status";
import { TicketIcon } from "../TicketIcon";
import { WORKING_POLL_MS } from "./working-poll";

/** Where a ticket linked in chat stands now. Nothing for a ticket the Board does not list. */
export function TicketLinkMark({ ticketId }: { ticketId: string }) {
  const queries = useSpaceQueries();
  const labels = useTicketStatusLabels();
  const find = (list: ListTicketsOutput | undefined) =>
    list?.tickets.find((ticket) => ticket.id === ticketId);
  // Every link shares the Board's one list.
  const ticket = useQuery({
    ...queries.tickets.list.queryOptions({ input: {} }),
    select: find,
    refetchInterval: (query) => (find(query.state.data)?.workingBotId ? WORKING_POLL_MS : false),
  }).data;
  if (!ticket) return null;
  return (
    <>
      <TicketIcon
        status={ticket.status}
        working={Boolean(ticket.workingBotId)}
        label={labels[ticket.status]}
        className="me-1 inline-block size-[1em] align-[-0.15em]"
      />
      {/* Keeps the icon on the line of the label's first word. */}
      {"\u2060"}
    </>
  );
}
