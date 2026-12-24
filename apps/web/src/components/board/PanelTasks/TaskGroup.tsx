import { Trans } from "@lingui/react/macro";
import type { TicketListItem } from "@rakazo/contracts";
import type { PanelTaskGroup } from "@rakazo/core/nurlings-board";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  SectionHeading,
} from "@rakazo/ui-web";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

function groupLabel(group: PanelTaskGroup) {
  switch (group) {
    case "needsYou":
      return <Trans>Needs you</Trans>;
    case "working":
      return <Trans>Working</Trans>;
    case "upNext":
      return <Trans>Up next</Trans>;
    case "resolved":
      return <Trans>Resolved</Trans>;
  }
}

/** A named group of tasks, absent when empty. Resolved starts folded and shows its count. */
export function TaskGroup({
  group,
  tickets,
  limit,
  children,
}: {
  group: PanelTaskGroup;
  tickets: TicketListItem[];
  limit?: number;
  children: (ticket: TicketListItem) => ReactNode;
}) {
  if (!tickets.length) return null;
  const rows = <ul>{(limit ? tickets.slice(0, limit) : tickets).map(children)}</ul>;
  if (group !== "resolved")
    return (
      <div data-testid={`panel-tasks-${group}`}>
        <SectionHeading variant="label" className="mb-1">
          {groupLabel(group)}
        </SectionHeading>
        {rows}
      </div>
    );
  return (
    <Collapsible data-testid={`panel-tasks-${group}`}>
      <SectionHeading variant="label" className="mb-1">
        <CollapsibleTrigger className="group -my-2 flex min-h-10 items-center gap-1 rounded-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
          {groupLabel(group)}
          <span className="tabular-nums">{tickets.length}</span>
          <ChevronDown
            aria-hidden="true"
            className="size-3.5 transition-transform group-data-panel-open:rotate-180"
          />
        </CollapsibleTrigger>
      </SectionHeading>
      <CollapsibleContent>{rows}</CollapsibleContent>
    </Collapsible>
  );
}
