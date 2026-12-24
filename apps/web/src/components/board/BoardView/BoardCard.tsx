import { i18n } from "@lingui/core";
import { Trans, useLingui } from "@lingui/react/macro";
import type { Bot, TicketListItem, TicketStatus } from "@rakazo/contracts";
import { TICKET_STATUSES } from "@rakazo/contracts";
import { ticketCard } from "@rakazo/core/nurlings-board";
import {
  BotAvatar,
  Button,
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@rakazo/ui-web";
import { Ellipsis, Flag, Paperclip } from "lucide-react";
import { useTicketPriorityLabels } from "../../../pages/space/ticket-priority";
import { useTicketStatusLabels } from "../../../pages/space/ticket-status";
import { Shimmer } from "../../ai/primitives";
import { TicketIcon } from "../TicketIcon";
import { CardDates } from "../TicketModal/CardDates";
import { useRelativeDayLabels } from "../TicketModal/DatePicker";
import { NeedsYou } from "../TicketModal/NeedsYou";
import { CardCover } from "./CardCover";

/** The drag payload type, so a drop only accepts board cards. */
export const CARD_DRAG_TYPE = "application/x-nurlings-ticket";

type Props = {
  ticket: TicketListItem;
  bots: Bot[];
  timeZone: string;
  busy: boolean;
  onOpen: () => void;
  onMove: (status: TicketStatus) => void;
  onApprove: () => void;
  onArchive: () => void;
};

export function BoardCard({
  ticket,
  bots,
  timeZone,
  busy,
  onOpen,
  onMove,
  onApprove,
  onArchive,
}: Props) {
  const { t } = useLingui();
  const statuses = useTicketStatusLabels();
  const priorities = useTicketPriorityLabels();
  const { owner, worker, finished, cover, priority } = ticketCard(ticket, {
    bots,
    now: new Date(),
    timeZone,
    labels: useRelativeDayLabels(),
    locale: i18n.locale || "en",
  });
  const workerName = worker?.name;
  return (
    <article
      data-testid={`board-card-${ticket.id}`}
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData(CARD_DRAG_TYPE, ticket.id);
        event.dataTransfer.effectAllowed = "move";
      }}
      className={cn(
        "group relative flex flex-col gap-2 rounded-xl border bg-card p-3 text-card-foreground shadow-xs hover:border-foreground/20",
        finished && "opacity-70",
      )}
    >
      {cover ? <CardCover cover={cover} /> : null}
      <div className="flex min-h-5 items-center gap-2 text-label text-muted-foreground">
        <TicketIcon
          status={ticket.status}
          working={Boolean(ticket.workingBotId)}
          className="size-3.5"
        />
        <span>{ticket.ref}</span>
        {ticket.needsUser ? <NeedsYou /> : null}
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={t`Move to`}
            data-testid="card-move"
            className="relative z-10 -my-1 ml-auto inline-flex size-6 items-center justify-center rounded-md text-muted-foreground opacity-0 outline-none group-hover:opacity-100 hover:bg-accent focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:opacity-100 data-popup-open:opacity-100"
          >
            <Ellipsis size={14} />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-auto min-w-40">
            <DropdownMenuRadioGroup
              value={ticket.status}
              onValueChange={(value) => onMove(value as TicketStatus)}
            >
              {TICKET_STATUSES.map((value) => (
                <DropdownMenuRadioItem key={value} value={value}>
                  <TicketIcon status={value} className="size-3.5" />
                  {statuses[value]}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem data-testid="card-archive" onClick={onArchive}>
              <Trans>Archive</Trans>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <h3 className="text-body leading-snug font-medium">
        <button
          type="button"
          data-testid="card-open"
          className="text-left outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
          onClick={onOpen}
        >
          {ticket.title}
        </button>
      </h3>
      {workerName ? (
        <p data-testid="card-working" className="truncate text-label">
          <Shimmer>
            <Trans>{workerName} is working…</Trans>
          </Shimmer>
        </p>
      ) : ticket.lastComment ? (
        <p
          data-testid="card-last"
          dir="auto"
          className="line-clamp-2 text-label leading-relaxed break-words text-muted-foreground"
        >
          {ticket.lastComment}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-label text-muted-foreground">
        {owner ? (
          <span data-testid="card-owner" className="inline-flex min-w-0 items-center gap-1.5">
            <BotAvatar
              color={owner.color}
              identity={owner.id}
              status={worker?.id === owner.id ? "running" : undefined}
              size={16}
            />
            <span className="truncate">{owner.name}</span>
          </span>
        ) : null}
        {priority ? (
          <span data-testid="card-priority" className="inline-flex items-center gap-1">
            <Flag
              size={12}
              aria-hidden="true"
              fill="currentColor"
              className={priority === "urgent" ? "text-destructive" : "text-warning"}
            />
            {priorities[priority]}
          </span>
        ) : null}
        <CardDates ticket={ticket} timeZone={timeZone} />
        {ticket.fileCount > 0 ? (
          <span data-testid="card-files" className="inline-flex items-center gap-1">
            <Paperclip size={12} aria-hidden="true" />
            <span className="sr-only">{t`Files`}</span>
            {ticket.fileCount}
          </span>
        ) : null}
      </div>
      {ticket.status === "review" ? (
        <Button
          size="sm"
          className="relative z-10 rounded-full"
          disabled={busy}
          onClick={onApprove}
        >
          <Trans>Approve</Trans>
        </Button>
      ) : null}
    </article>
  );
}
