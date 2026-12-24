import { Trans } from "@lingui/react/macro";
import type { TicketListItem } from "@rakazo/contracts";
import { Button } from "@rakazo/ui-web";
import { formatRelativeTime } from "../../../lib/locale/relative-time";
import { useTicketStatusLabels } from "../../../pages/space/ticket-status";
import { Shimmer } from "../../ai/primitives";
import { CardDates } from "../TicketModal/CardDates";
import { STATUS_DOT } from "../TicketModal/Properties";

/** One task: its status mark and title, then where it stands. Wide panels put both on one line. */
export function TaskRow({
  ticket,
  timeZone,
  busy,
  onOpen,
  onApprove,
}: {
  ticket: TicketListItem;
  timeZone: string;
  busy: boolean;
  onOpen: () => void;
  onApprove: () => void;
}) {
  const status = useTicketStatusLabels()[ticket.status];
  return (
    <li
      data-testid={`panel-task-${ticket.id}`}
      className="relative -mx-2.5 flex items-start gap-2.5 rounded-lg px-2.5 py-2 hover:bg-accent/50"
    >
      <span
        aria-hidden="true"
        className={`mt-1.5 size-2 shrink-0 rounded-full ${STATUS_DOT[ticket.status]}`}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 @min-[40rem]:flex-row @min-[40rem]:items-baseline @min-[40rem]:gap-3">
        <button
          type="button"
          onClick={onOpen}
          className="min-w-0 shrink-0 truncate text-start text-body font-medium outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring @min-[40rem]:max-w-1/2"
        >
          <bdi>{ticket.title}</bdi>
        </button>
        <span className="flex min-w-0 items-center gap-2 text-label text-muted-foreground">
          <span className="shrink-0 text-foreground/80">
            {ticket.workingBotId ? <Shimmer>{status}</Shimmer> : status}
          </span>
          {ticket.lastComment ? (
            <bdi className="truncate">{ticket.lastComment}</bdi>
          ) : ticket.startAt || ticket.dueAt ? (
            <CardDates ticket={ticket} timeZone={timeZone} />
          ) : null}
        </span>
      </div>
      {ticket.status === "review" ? (
        <Button
          size="xs"
          variant="secondary"
          className="relative z-10 my-auto shrink-0"
          disabled={busy}
          onClick={onApprove}
        >
          <Trans>Approve</Trans>
        </Button>
      ) : (
        <time
          dateTime={ticket.updatedAt}
          className="shrink-0 pt-0.5 text-label text-muted-foreground"
        >
          {formatRelativeTime(ticket.updatedAt)}
        </time>
      )}
    </li>
  );
}
