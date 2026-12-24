import { Trans, useLingui } from "@lingui/react/macro";
import type { Bot, TicketListItem } from "@rakazo/contracts";
import { Button } from "@rakazo/ui-web";
import { ChevronDown, ChevronUp, SquareArrowOutUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { ActivityFeed } from "../TicketModal/ActivityFeed";
import { NeedsYou } from "../TicketModal/NeedsYou";
import { ReplyBox } from "../TicketModal/ReplyBox";
import { TicketModal } from "../TicketModal/TicketModal";
import { TicketPane } from "../TicketModal/TicketPane";
import { useTicketWindow } from "../TicketModal/use-ticket-window";

/** A ticket inside the panel: what it is, what happened, and a reply, beside the chat. */
export function TaskView({
  ticket,
  bot,
  timeZone,
  revision,
  previous,
  next,
  header,
  onOpen,
  onChanged,
}: {
  ticket: TicketListItem;
  bot: Bot;
  timeZone: string;
  revision: number;
  previous: string | null;
  next: string | null;
  /** The layer's top row, given this ticket's own controls. */
  header: (controls: ReactNode) => ReactNode;
  onOpen: (id: string) => void;
  onChanged: () => Promise<unknown>;
}) {
  const { t } = useLingui();
  const [full, setFull] = useState(false);
  const [replied, setReplied] = useState(false);
  const { viewer, bots, activity, items, busy, staged, failure, setError, update, approve } =
    useTicketWindow({ ticket, bots: [bot], revision, onChanged });

  return (
    <>
      {header(
        <>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t`Previous task`}
            disabled={!previous}
            onClick={() => previous && onOpen(previous)}
          >
            <ChevronUp />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t`Next task`}
            disabled={!next}
            onClick={() => next && onOpen(next)}
          >
            <ChevronDown />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t`Open full ticket`}
            onClick={() => setFull(true)}
          >
            <SquareArrowOutUpRight />
          </Button>
        </>,
      )}
      <div
        data-testid="panel-task-view"
        className="rk-scroll min-h-0 flex-1 space-y-5 overflow-y-auto px-5 pb-5"
      >
        <div className="flex min-h-5 items-center gap-2 text-label text-muted-foreground">
          <span>{ticket.ref}</span>
          {ticket.needsUser ? <NeedsYou /> : null}
        </div>
        <TicketPane
          ticket={ticket}
          bots={bots}
          timeZone={timeZone}
          working={activity.working}
          busy={busy}
          files={activity.files}
          failure={failure}
          narrow
          onUpdate={(patch) => void update(patch)}
        />
        <ActivityFeed
          items={items}
          bots={bots}
          viewer={viewer}
          files={activity.files}
          runs={activity.runs}
          ownerBotId={ticket.assigneeBotId}
          follow={replied}
        />
      </div>
      <footer className="space-y-2.5 px-5 pt-2.5 pb-[max(env(safe-area-inset-bottom),1rem)]">
        {ticket.status === "review" ? (
          <Button
            data-testid="panel-task-approve"
            className="w-full"
            disabled={busy}
            onClick={approve}
          >
            <Trans>Approve</Trans>
          </Button>
        ) : null}
        <ReplyBox
          ticketId={ticket.id}
          ownerBotId={ticket.assigneeBotId}
          files={staged}
          bots={bots}
          onSent={(comment) => {
            setReplied(true);
            activity.addComment(comment);
          }}
          onError={setError}
        />
      </footer>
      {full ? (
        <TicketModal
          ticket={ticket}
          bots={bots}
          timeZone={timeZone}
          revision={revision}
          onClose={() => setFull(false)}
          onChanged={async () => {
            await onChanged();
          }}
        />
      ) : null}
    </>
  );
}
