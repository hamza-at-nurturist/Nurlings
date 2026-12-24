import type { MessageBlock } from "@rakazo/contracts";
import type { Prisma } from "@rakazo/db";
import {
  appendEventInTransaction,
  createThreadMessageInTransaction,
  storedMessageBlocks,
  THREAD_LOCK_TRANSACTION_OPTIONS,
  withTransactionRetry,
} from "@rakazo/db";
import type { ExecutorDeps } from "../../runs/executor/executor-deps.js";
import { ticketResultText } from "./chat-tickets.prompt.js";

/** The moves that are news to the person who asked. */
const REPORTED_STATUSES = new Set(["review", "done", "blocked"]);

/**
 * Tells the chat a ticket came from how a run on it ended: what the run moved to In review, Done
 * or Blocked, or that it failed. Ticket runs cannot write to chat themselves. The message carries
 * no run id, because a ticket run's own messages stay off the transcript.
 */
export async function reportTicketResult(
  deps: Pick<ExecutorDeps, "prisma"> & { events: Pick<ExecutorDeps["events"], "notify"> },
  ended: { runId: string; outcome: string },
): Promise<void> {
  const failed = ended.outcome === "failed";
  if (!failed && ended.outcome !== "completed") return;
  const run = await deps.prisma.run.findFirst({
    where: { id: ended.runId, trigger: "tickets" },
    select: {
      id: true,
      spaceId: true,
      botId: true,
      createdAt: true,
      startedAt: true,
      bot: { select: { name: true } },
      task: {
        select: {
          ticket: {
            select: {
              id: true,
              title: true,
              status: true,
              assigneeBotId: true,
              archivedAt: true,
              sourceThreadId: true,
            },
          },
        },
      },
    },
  });
  const ticket = run?.task.ticket;
  // A Nurling called in by a mention answers on the ticket; only its owner's work is reported.
  if (!run || !ticket?.sourceThreadId || ticket.archivedAt || ticket.assigneeBotId !== run.botId)
    return;
  const since = { gte: run.startedAt ?? run.createdAt };
  if (!failed) {
    const moved = await deps.prisma.ticketEvent.findFirst({
      where: { ticketId: ticket.id, actorBotId: run.botId, kind: "status", createdAt: since },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: { status: true },
    });
    if (!moved || moved.status !== ticket.status || !REPORTED_STATUSES.has(ticket.status)) return;
  }
  if (await waitsOnCard(deps, run.id)) return;
  const thread = await deps.prisma.thread.findFirst({
    where: { id: ticket.sourceThreadId, spaceId: run.spaceId, botId: { not: null } },
    select: { id: true, botId: true },
  });
  if (!thread?.botId) return;
  const comment = failed
    ? null
    : await deps.prisma.ticketComment.findFirst({
        where: { ticketId: ticket.id, authorBotId: run.botId, createdAt: since },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        select: { body: true },
      });
  const text = ticketResultText({
    ticket,
    failed,
    ...(comment ? { comment: comment.body } : {}),
    ...(thread.botId !== run.botId ? { worker: run.bot.name } : {}),
  });
  await postOnce(
    deps,
    { spaceId: run.spaceId, threadId: thread.id, botId: thread.botId },
    `ticket-result:${run.id}`,
    text,
  );
}

/** An ask or approval card the run left in chat already says what it needs. */
async function waitsOnCard(deps: Pick<ExecutorDeps, "prisma">, runId: string) {
  const messages = await deps.prisma.message.findMany({
    where: { runId, role: "bot" },
    select: { id: true, blocks: true },
  });
  return messages.some((message) =>
    storedMessageBlocks(message).some((block) => block.kind === "ask" && !block.answer),
  );
}

async function postOnce(
  deps: Parameters<typeof reportTicketResult>[0],
  chat: { spaceId: string; threadId: string; botId: string },
  clientNonce: string,
  text: string,
) {
  const blocks: MessageBlock[] = [{ kind: "text", text }];
  const write = async (tx: Prisma.TransactionClient) => {
    await tx.$queryRaw`SELECT id FROM threads WHERE id = ${chat.threadId} FOR UPDATE`;
    const posted = await tx.message.findFirst({
      where: { threadId: chat.threadId, clientNonce },
      select: { id: true },
    });
    if (posted) return null;
    const message = await createThreadMessageInTransaction(tx, {
      threadId: chat.threadId,
      role: "bot",
      blocks,
      botId: chat.botId,
      markUnread: true,
      clientNonce,
    });
    return appendEventInTransaction(tx, {
      ...chat,
      type: "thread.message.created",
      payload: { messageId: message.id, seq: message.seq, role: "bot", blocks },
    });
  };
  const event = await withTransactionRetry(() =>
    deps.prisma.$transaction(write, THREAD_LOCK_TRANSACTION_OPTIONS),
  );
  if (event) await deps.events.notify(chat.threadId, event.seq);
}
