import { Trans, useLingui } from "@lingui/react/macro";
import type { Bot, TicketListItem } from "@rakazo/contracts";
import type { PanelTaskGroup } from "@rakazo/core/nurlings-board";
import { panelTasks, quickAddTicket, taskNeighbours } from "@rakazo/core/nurlings-board";
import { Button } from "@rakazo/ui-web";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { ReactNode } from "react";
import { Suspense, useRef, useState } from "react";
import { lazyComponent } from "../../../lib/platform/preload-recovery";
import { useSave, useSpaceQueries } from "../../../lib/query/query";
import { errorText } from "../../../lib/query/user-error";
import { useWorkspaceApps } from "../../../lib/use-lab";
import { BotPanelExpand } from "../../../pages/shell/bot-panel-expand";
import { PanelSection } from "../../../pages/shell/bots/bot-settings-sections";
import { PanelHeader } from "../../../pages/shell/panel-header";
import { Notice } from "../../Notice";
import { AddTask } from "./AddTask";
import { PanelLayer } from "./PanelLayer";
import { TaskGroup } from "./TaskGroup";
import { TaskRow } from "./TaskRow";
import { useRequestedTicket } from "./ticket-links";

const TaskView = lazyComponent(() => import("./TaskView").then((module) => module.TaskView));

const NO_TICKETS: TicketListItem[] = [];
const SECTION_ROWS = 5;
/** A run can end without changing its ticket, so a working list is read again until it settles. */
const WORKING_POLL_MS = 5_000;
const ALL_GROUPS: PanelTaskGroup[] = ["needsYou", "working", "upNext", "resolved"];

type Change = { add: string } | { approve: string };

/** The Board's tickets for one Nurling, in its panel. Absent while the Board is off. */
export function PanelTasks({ bot, onClose }: { bot: Bot; onClose?: () => void }) {
  const boardOn = useWorkspaceApps().some((app) => app.id === "board");
  return boardOn ? <Tasks key={bot.id} bot={bot} onClose={onClose} /> : null;
}

function Tasks({ bot, onClose }: { bot: Bot; onClose?: () => void }) {
  const { t } = useLingui();
  const queries = useSpaceQueries();
  const list = useQuery({
    ...queries.tickets.list.queryOptions({ input: { assigneeBotId: bot.id } }),
    refetchInterval: (query) =>
      query.state.data?.tickets.some((ticket) => ticket.workingBotId) ? WORKING_POLL_MS : false,
  });
  const timeZone = useQuery(queries.me.queryOptions()).data?.timezone ?? "UTC";
  const groups = panelTasks(list.data?.tickets ?? NO_TICKETS);
  const [text, setText] = useState("");
  // The list and an open task cover the panel; a task opened from the list goes back to it.
  const [listOpen, setListOpen] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const section = useRef<HTMLDivElement>(null);
  useRequestedTicket(setOpenId);

  const change = useSave({
    stale: [queries.tickets.list.key()],
    failed: t`Could not save`,
    save: async (input: Change, rpc) => {
      if ("approve" in input) return rpc.tickets.approve({ id: input.approve });
      const ticket = quickAddTicket(input.add, []);
      return ticket ? rpc.tickets.create({ ...ticket, assigneeBotId: bot.id }) : undefined;
    },
    onSaved: (_saved, input) => {
      if ("add" in input) setText("");
    },
  });
  const add = (
    <AddTask
      value={text}
      onChange={setText}
      onAdd={() => {
        if (text.trim()) change.run({ add: text });
      }}
      disabled={change.pending}
    />
  );
  const error = list.error ? <Notice tone="error">{errorText(list.error)}</Notice> : null;
  const group = (name: PanelTaskGroup, limit?: number) => (
    <TaskGroup key={name} group={name} tickets={groups[name]} limit={limit}>
      {(ticket) => (
        <TaskRow
          key={ticket.id}
          ticket={ticket}
          timeZone={timeZone}
          busy={change.pending}
          onOpen={() => setOpenId(ticket.id)}
          onApprove={() => change.run({ approve: ticket.id })}
        />
      )}
    </TaskGroup>
  );

  const open = openId
    ? ALL_GROUPS.flatMap((name) => groups[name]).find((ticket) => ticket.id === openId)
    : undefined;
  const host = section.current?.closest('[data-testid="side-panel"]');
  const back = () => (open ? setOpenId(null) : setListOpen(false));
  const header = (title: ReactNode) => (
    <div className="px-5">
      <PanelHeader>
        <div className="flex min-w-0 items-center gap-2">
          <Button variant="floating" size="icon-lg" aria-label={t`Back`} onClick={back}>
            <ChevronLeft className="size-4.5 rtl:rotate-180" strokeWidth={1.75} />
          </Button>
          {title}
        </div>
        <div className="flex gap-2">
          <BotPanelExpand />
          <Button variant="floating" size="icon-lg" aria-label={t`Close panel`} onClick={onClose}>
            <X className="size-4.5" strokeWidth={1.75} />
          </Button>
        </div>
      </PanelHeader>
    </div>
  );

  return (
    <div ref={section} data-testid="panel-tasks" className="@container">
      <PanelSection
        label={
          list.data?.tickets.length ? (
            <button
              type="button"
              onClick={() => setListOpen(true)}
              className="flex items-center gap-1 rounded-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Trans>Tasks</Trans>
              <ChevronRight aria-hidden="true" className="size-3.5 rtl:rotate-180" />
            </button>
          ) : (
            <Trans>Tasks</Trans>
          )
        }
      >
        <div className="space-y-3">
          {add}
          {error}
          {group("needsYou", SECTION_ROWS)}
          {group("working", SECTION_ROWS)}
        </div>
      </PanelSection>
      {host && (listOpen || open) ? (
        <PanelLayer host={host} label={open?.title ?? t`Tasks`} onBack={back}>
          {listOpen ? (
            <div hidden={Boolean(open)} className="flex min-h-0 flex-1 flex-col">
              {header(
                <span className="text-body-lg font-medium text-foreground">
                  <Trans>Tasks</Trans>
                </span>,
              )}
              <div
                data-testid="panel-task-list"
                className="rk-scroll @container min-h-0 flex-1 space-y-5 overflow-y-auto px-5 pb-5"
              >
                {add}
                {error}
                {ALL_GROUPS.map((name) => group(name))}
              </div>
            </div>
          ) : null}
          {open ? (
            <Suspense fallback={header(null)}>
              <TaskView
                key={open.id}
                ticket={open}
                bot={bot}
                timeZone={timeZone}
                revision={list.dataUpdatedAt}
                {...taskNeighbours(groups, open.id)}
                header={header}
                onOpen={setOpenId}
                onChanged={() => list.refetch()}
              />
            </Suspense>
          ) : null}
        </PanelLayer>
      ) : null}
    </div>
  );
}
