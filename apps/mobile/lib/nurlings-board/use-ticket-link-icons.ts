import { ticketIcon } from "@rakazo/core/nurlings-board";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useSpaceChanges } from "../api/roster-signals";
import { useMobileTokens } from "../native/native";
import { queryClient, rpcQuery } from "../query/query";
import { ticketIconColor } from "./ticket-icon-color";
import { TICKET_ICON_IMAGES } from "./ticket-icon-images";

const WORKING_POLL_MS = 5_000;

/**
 * The picture before each ticket linked in a message, from the Board's one list. Native text takes
 * a still picture, so a ticket being worked on has its own icon here but does not turn.
 */
export function useTicketLinkIcons(ticketIds: readonly string[]) {
  const tokens = useMobileTokens();
  const enabled = ticketIds.length > 0;
  const { data, refetch } = useQuery(
    {
      ...rpcQuery("tickets/list", {}),
      enabled,
      refetchInterval: (query) =>
        query.state.data?.tickets.some(
          (ticket) => ticket.workingBotId && ticketIds.includes(ticket.id),
        )
          ? WORKING_POLL_MS
          : false,
    },
    queryClient,
  );
  // Messages that hear the same change share one read.
  useSpaceChanges("board", () => refetch({ cancelRefetch: false }), enabled);
  return useMemo(
    () =>
      new Map(
        (data?.tickets ?? [])
          .filter((ticket) => ticketIds.includes(ticket.id))
          .map((ticket) => {
            const icon = ticketIcon(ticket.status, Boolean(ticket.workingBotId));
            return [
              ticket.id,
              {
                iconUri: TICKET_ICON_IMAGES[icon],
                iconTintColor: ticketIconColor(icon, tokens),
              },
            ];
          }),
      ),
    [data, ticketIds, tokens],
  );
}
