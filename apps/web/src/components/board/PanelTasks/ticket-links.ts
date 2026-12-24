import type { Bot } from "@rakazo/contracts";
import { linkedTicketId, panelTasks, ticketPath } from "@rakazo/core/nurlings-board";
import { bestEffort } from "@rakazo/logging/best-effort";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { useSpaceQueries } from "../../../lib/query/query";
import { useEventListener } from "../../../lib/use-event-listener";

let requested: string | null = null;
const listeners = new Set<() => void>();

function request(ticketId: string | null) {
  requested = ticketId;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The ticket a plain click on a link opens; a click meant for a new tab keeps its meaning. */
function clickedTicketId(event: MouseEvent): string | undefined {
  if (event.defaultPrevented || event.button !== 0) return undefined;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return undefined;
  const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
  return linkedTicketId(link?.getAttribute("href") ?? "");
}

/**
 * Opens ticket links in the open Nurling's panel, or on the Board when it has no such ticket,
 * instead of in a new tab.
 */
export function useTicketLinks(
  bot: Bot | undefined,
  showPanel: () => void,
  navigate: (path: string) => void,
) {
  const queries = useSpaceQueries();
  const client = useQueryClient();
  const chat = useRef(bot?.id);
  chat.current = bot?.id;

  async function open(ticketId: string) {
    const listed = bot
      ? await bestEffort(
          "look up a linked ticket",
          client.fetchQuery(
            queries.tickets.list.queryOptions({ input: { assigneeBotId: bot.id } }),
          ),
        )
      : undefined;
    // The person went to another chat meanwhile.
    if (chat.current !== bot?.id) return;
    const inPanel = Object.values(panelTasks(listed?.tickets ?? [])).some((group) =>
      group.some((ticket) => ticket.id === ticketId),
    );
    if (!inPanel) return navigate(ticketPath(ticketId));
    request(ticketId);
    showPanel();
  }

  useEventListener(document, "click", (event) => {
    const ticketId = clickedTicketId(event);
    if (!ticketId) return;
    event.preventDefault();
    void open(ticketId);
  });
}

/** Hands the panel the ticket a link asked for, once. */
export function useRequestedTicket(show: (ticketId: string) => void) {
  const ticketId = useSyncExternalStore(
    subscribe,
    () => requested,
    () => null,
  );
  useEffect(() => {
    if (!ticketId) return;
    request(null);
    show(ticketId);
  }, [ticketId]);
}
