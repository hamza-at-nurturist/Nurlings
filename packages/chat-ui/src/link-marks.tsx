import { linkedTicketId } from "@rakazo/core/nurlings-board";
import type { ComponentType, ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";

/** What the app draws before a link to a ticket on web. */
export const TicketLinkMarkContext = createContext<ComponentType<{ ticketId: string }> | null>(
  null,
);

/** Adds the app's mark to a link that names a ticket. */
export function markedLink<P extends { href?: string; children?: ReactNode }>(
  Anchor: ComponentType<P>,
) {
  return function MarkedLink(props: P) {
    const Mark = useContext(TicketLinkMarkContext);
    const ticketId = Mark ? linkedTicketId(props.href ?? "") : undefined;
    if (!Mark || !ticketId) return <Anchor {...props} />;
    return (
      <Anchor {...props}>
        <Mark ticketId={ticketId} />
        {props.children}
      </Anchor>
    );
  };
}

type LinkIcon = { iconUri: string; iconTintColor: string };
type UseTicketLinkIcons = (ticketIds: readonly string[]) => ReadonlyMap<string, LinkIcon>;

const NO_ICONS: ReadonlyMap<string, LinkIcon> = new Map();

/** The app's hook for the pictures native text draws before links to tickets. */
export const TicketLinkIconsContext = createContext<UseTicketLinkIcons>(() => NO_ICONS);

/** Native link contents with a picture added to each link that names a ticket. */
export function useMarkedLinks<T extends object>(
  links: readonly { url: string }[],
  content: Record<string, T>,
): Record<string, T | LinkIcon> {
  const tickets = useMemo(
    () =>
      links.flatMap(({ url }) => {
        const ticketId = linkedTicketId(url);
        return ticketId ? [{ url, ticketId }] : [];
      }),
    [links],
  );
  const ticketIds = useMemo(() => tickets.map((ticket) => ticket.ticketId), [tickets]);
  const useIcons = useContext(TicketLinkIconsContext);
  const icons = useIcons(ticketIds);
  return useMemo(() => {
    if (!tickets.length) return content;
    const marked: Record<string, T | LinkIcon> = { ...content };
    for (const { url, ticketId } of tickets) {
      const icon = icons.get(ticketId);
      if (icon) marked[url] = icon;
    }
    return marked;
  }, [tickets, content, icons]);
}
