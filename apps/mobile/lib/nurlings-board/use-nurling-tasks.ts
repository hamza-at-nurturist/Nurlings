import { useTimeout } from "@rakazo/chat-ui/hooks";
import { refreshQueriesAfterInFlight } from "@rakazo/core";
import { panelTasks } from "@rakazo/core/nurlings-board";
import { useIsFocused } from "expo-router";
import { useSpaceChanges } from "../api/roster-signals";
import { useAppForeground } from "../platform/app-foreground";
import { queryClient, rpcQuery, useSave } from "../query/query";
import { useScreenQuery } from "../query/screen-query";

const ROWS_MAX = 3;
const WORKING_POLL_MS = 5_000;

/** A Nurling's current tickets for its own screen, those that need the user first. */
export function useNurlingTasks(botId: string, onApproveFailed: (cause: Error) => void) {
  const read = rpcQuery("tickets/list", { assigneeBotId: botId });
  const { data, dataUpdatedAt, errorUpdatedAt, refetch } = useScreenQuery(read);
  const focused = useIsFocused();
  const foreground = useAppForeground();
  useSpaceChanges(
    "board",
    () => refreshQueriesAfterInFlight(queryClient, { queryKey: read.queryKey }),
    focused,
  );

  // A run can end without changing its ticket, so its icon is checked while it turns.
  const tickets = data?.tickets ?? [];
  const polling = focused && foreground && tickets.some((ticket) => ticket.workingBotId);
  useTimeout(
    () => void refetch({ cancelRefetch: false }),
    polling ? WORKING_POLL_MS : null,
    Math.max(dataUpdatedAt, errorUpdatedAt),
  );

  const approve = useSave({
    save: (ticketId: string, send) => send("tickets/approve", { id: ticketId }),
    stale: [read.queryKey],
    onFailed: (cause) => {
      onApproveFailed(cause);
      void refetch();
    },
  });

  const { needsYou, working } = panelTasks(tickets);
  return {
    hasTickets: tickets.length > 0,
    current: [...needsYou, ...working].slice(0, ROWS_MAX),
    approve,
  };
}
