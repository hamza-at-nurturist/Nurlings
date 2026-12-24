import type { Ticket } from "@rakazo/contracts";
import { isTicketCompletedStatus, TicketAttachmentSchema } from "@rakazo/contracts";
import { ticketPath } from "@rakazo/core/nurlings-board";
import {
  loadRunSourceAttachmentMessages,
  parseTicketAttachments,
  storedMessageBlocks,
} from "@rakazo/db";
import type { RunContext } from "../../runs/assembly/run-context.js";
import { isTicketStartPending } from "../ticket-dates.js";
import { updateTicket } from "../ticket-tools.js";
import { CHAT_TICKET_GUIDANCE, WORK_NOT_STARTED } from "./chat-tickets.prompt.js";

type ChatTurn = {
  trigger: string;
  botId: string;
  /** Whose own chat the run's thread is; null for a group, a side chat or a helper. */
  threadBotId: string | null;
  ownerStartedRun: boolean;
  voiceCall: boolean;
  /** A connected chat app, or a chat with someone other than the owner. */
  outsideChat: boolean;
  privateMemberUserId?: string | null;
};

/** Whether the run answers a person who wrote in the Nurling's own chat in the app. */
export function answersPersonInOwnChat(turn: ChatTurn): boolean {
  return (
    (turn.trigger === "user" || turn.trigger === "follow_up") &&
    turn.ownerStartedRun &&
    turn.threadBotId === turn.botId &&
    !turn.voiceCall &&
    !turn.outsideChat &&
    !turn.privateMemberUserId
  );
}

/** The instructions for organizing chat requests, only where a ticket can be created and started. */
export function chatTicketGuidance(
  turn: ChatTurn,
  tools: readonly { name: string }[],
): string | undefined {
  const offered = ["board_tickets", "ticket_create", "ticket_update"].every((name) =>
    tools.some((tool) => tool.name === name),
  );
  return offered && answersPersonInOwnChat(turn) ? CHAT_TICKET_GUIDANCE : undefined;
}

export function runAnswersPersonInOwnChat(ctx: RunContext): boolean {
  return answersPersonInOwnChat({
    trigger: ctx.run.trigger,
    botId: ctx.bot.id,
    threadBotId: ctx.thread.botId,
    ownerStartedRun: ctx.source.ownerStartedRun,
    voiceCall: ctx.source.voiceCall,
    outsideChat: ctx.source.messagingChannelRun,
    privateMemberUserId: ctx.privateMemberUserId,
  });
}

/**
 * Finishes a `ticket_create` or `ticket_update` made while answering a person: the files they sent
 * go on the ticket, and `work_now` starts its owner in the background. Any other run gets the saved
 * ticket only, so background work can never start more background work.
 */
export async function finishTicketFromChat<T extends { ticket: Ticket } | { error: string }>(
  ctx: RunContext,
  args: Record<string, unknown>,
  saved: T,
) {
  if ("error" in saved) return saved;
  const workNow = args.work_now === true;
  const { ticket } = saved;
  if (!runAnswersPersonInOwnChat(ctx))
    return workNow ? { ...saved, started: false, note: WORK_NOT_STARTED } : saved;
  const link = ticketPath(ticket.id);
  await attachChatFiles(ctx, ticket.id);
  if (!workNow) return { ...saved, link };
  const working = await startWork(ctx, ticket, args.status !== undefined);
  return working
    ? { ticket: working, link, started: true }
    : { ...saved, link, started: false, note: WORK_NOT_STARTED };
}

async function startWork(ctx: RunContext, ticket: Ticket, statusGiven: boolean) {
  const { deps, run, bot } = ctx;
  if (!deps.onTicketChange || ticket.assigneeBotId !== bot.id || ticket.archivedAt) return null;
  const dates = await deps.prisma.ticket.findFirst({
    where: { id: ticket.id, spaceId: run.spaceId },
    select: { startAt: true, startWokenAt: true },
  });
  if (!dates || isTicketStartPending(dates, new Date())) return null;
  let current = ticket;
  // More work on a ticket that waited for the user or was finished takes it up again.
  if (!statusGiven && current.status !== "todo" && current.status !== "doing") {
    const reopened = await updateTicket(deps, {
      spaceId: run.spaceId,
      botId: bot.id,
      userId: run.userId,
      id: ticket.id,
      status: "doing",
    });
    if (!("ticket" in reopened) || !reopened.ticket) return null;
    current = reopened.ticket;
  }
  if (isTicketCompletedStatus(current.status)) return null;
  await deps.onTicketChange({
    spaceId: run.spaceId,
    boardId: current.boardId,
    ticketId: current.id,
    assigneeBotId: bot.id,
    wakeAssignee: true,
  });
  return current;
}

/** Files sent with the messages this run answers become the person's own files on the ticket. */
async function attachChatFiles(ctx: RunContext, ticketId: string) {
  const { deps, run, thread } = ctx;
  const messages = await loadRunSourceAttachmentMessages(deps.prisma, {
    threadId: thread.id,
    runId: run.id,
    sourceMessageId: run.sourceMessageId,
  });
  const sent = messages.flatMap((message) =>
    storedMessageBlocks(message).flatMap((block) => {
      const file = TicketAttachmentSchema.safeParse(block);
      return file.success ? [file.data] : [];
    }),
  );
  if (sent.length === 0) return;
  await deps.prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM tickets WHERE id = ${ticketId} AND "spaceId" = ${run.spaceId} FOR UPDATE`;
    const comments = await tx.ticketComment.findMany({
      where: { ticketId, spaceId: run.spaceId },
      select: { attachments: true },
    });
    const attached = new Set(
      comments.flatMap((comment) =>
        parseTicketAttachments(comment.attachments).map((file) => file.artifactId),
      ),
    );
    const attachments = sent.filter((file) => !attached.has(file.artifactId));
    if (attachments.length === 0) return;
    await tx.ticketComment.create({
      data: { ticketId, spaceId: run.spaceId, authorUserId: run.userId, body: "", attachments },
    });
  });
}
