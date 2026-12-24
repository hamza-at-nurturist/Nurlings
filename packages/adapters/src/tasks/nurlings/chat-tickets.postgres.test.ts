import type { MessageBlock } from "@rakazo/contracts";
import {
  createThreadEvents,
  createThreadMessageInTransaction,
  listTicketFiles,
  parseTicketAttachments,
  storedMessageBlocks,
} from "@rakazo/db";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
  fakeJobs,
  phoneCallFixture,
  postgresOnly,
} from "../../phone-calls/phone-call.test-support.js";
import type { RunContext } from "../../runs/assembly/run-context.js";
import { taskTools } from "../../runs/tools/run-tools-tasks.js";
import { reportTicketResult } from "./ticket-result.js";

const postgres = postgresOnly ? describe : describe.skip;

postgres("tickets from chat (PostgreSQL)", () => {
  const db = phoneCallFixture();
  afterAll(() => db.close());
  const onTicketChange = vi.fn(async () => undefined);
  let ctx: RunContext;

  beforeAll(async () => {
    const { prisma, fixture } = db;
    const seeded = await db.seed();
    ctx = await fixture(
      async () =>
        ({
          deps: { prisma, events: createThreadEvents(prisma), jobs: fakeJobs(), onTicketChange },
          run: {
            ...(await prisma.run.findUniqueOrThrow({ where: { id: seeded.id } })),
            trigger: "user",
          },
          runId: seeded.id,
          bot: await prisma.bot.findUniqueOrThrow({ where: { id: seeded.botId } }),
          thread: await prisma.thread.findUniqueOrThrow({ where: { id: seeded.threadId } }),
          source: { ownerStartedRun: true, voiceCall: false, messagingChannelRun: false },
          secrets: ["s3cret-value"],
        }) as unknown as RunContext,
    );
  });
  beforeEach(() => {
    onTicketChange.mockClear();
  });

  async function call(
    name: "ticket_create" | "ticket_update" | "ticket_comment",
    args: Record<string, unknown>,
    from: RunContext = ctx,
  ) {
    const results: unknown[] = [];
    const finish = async (result: unknown) => {
      results.push(result);
      return result;
    };
    await taskTools[name]!(from, { args, finish } as unknown as Parameters<
      NonNullable<(typeof taskTools)[string]>
    >[1]);
    return results[0] as {
      ticket: { id: string; status: string };
      started?: boolean;
      link?: string;
      note?: string;
    };
  }
  const wakes = () => onTicketChange.mock.calls.flat().filter(wakesAssignee);
  const inTrigger = (trigger: string) =>
    ({ ...ctx, run: { ...ctx.run, trigger } }) as unknown as RunContext;

  /** A background run on the ticket, as the executor sees it when it ends. */
  async function ticketRun(ticketId: string) {
    const task = await db.prisma.task.create({
      data: {
        spaceId: ctx.run.spaceId,
        botId: ctx.bot.id,
        threadId: ctx.thread.id,
        userId: ctx.run.userId,
        prompt: "Work on the ticket",
        status: "running",
        ticketId,
      },
    });
    const {
      id: _id,
      taskId: _task,
      ...source
    } = await db.prisma.run.findUniqueOrThrow({
      where: { id: ctx.run.id },
    });
    const run = await db.prisma.run.create({
      data: {
        spaceId: source.spaceId,
        botId: source.botId,
        threadId: source.threadId,
        userId: source.userId,
        taskId: task.id,
        trigger: "tickets",
        status: "running",
        startedAt: new Date(),
      },
    });
    return { ...ctx, run, runId: run.id } as unknown as RunContext;
  }
  async function report(runId: string, outcome = "completed") {
    await reportTicketResult(ctx.deps, { runId, outcome });
    const posted = await db.prisma.message.findMany({
      where: { threadId: ctx.thread.id, clientNonce: `ticket-result:${runId}` },
    });
    return posted.map((message) => {
      expect(message.runId).toBeNull();
      return storedMessageBlocks(message)
        .map((block) => (block.kind === "text" ? block.text : block.kind))
        .join();
    });
  }

  it("starts one background run for its own ticket", () =>
    db.fixture(async () => {
      const made = await call("ticket_create", { title: "Report", work_now: true });
      expect(made).toMatchObject({
        started: true,
        link: `/app/board?ticket=${made.ticket.id}`,
      });
      expect(wakes()).toEqual([
        expect.objectContaining({ ticketId: made.ticket.id, assigneeBotId: ctx.bot.id }),
      ]);
      const row = await db.prisma.ticket.findUniqueOrThrow({ where: { id: made.ticket.id } });
      expect(row.sourceThreadId).toBe(ctx.thread.id);
    }));

  it.each(["tickets", "routine", "bot_message"])("saves but starts nothing from %s", (trigger) =>
    db.fixture(async () => {
      const made = await call("ticket_create", { title: "x", work_now: true }, inTrigger(trigger));
      expect(made).toMatchObject({ started: false, note: expect.any(String) });
      expect(wakes()).toEqual([]);
      const row = await db.prisma.ticket.findUniqueOrThrow({ where: { id: made.ticket.id } });
      expect(row.sourceThreadId).toBeNull();
    }),
  );

  it("starts nothing before a later start", () =>
    db.fixture(async () => {
      const made = await call("ticket_create", {
        title: "Later",
        start: "2999-01-01",
        work_now: true,
      });
      expect(made.started).toBe(false);
      expect(wakes()).toEqual([]);
    }));

  it("starts nothing for a ticket another Nurling owns", () =>
    db.fixture(async () => {
      const other = await db.prisma.bot.create({
        data: { spaceId: ctx.run.spaceId, userId: ctx.run.userId, name: "Other", color: "#000000" },
      });
      const made = await call("ticket_create", { title: "Theirs" });
      await db.prisma.ticket.update({
        where: { id: made.ticket.id },
        data: { assigneeBotId: other.id },
      });
      onTicketChange.mockClear();
      const updated = await call("ticket_update", {
        id: made.ticket.id,
        description: "More",
        work_now: true,
      });
      expect(updated.started).toBe(false);
      expect(wakes()).toEqual([]);
    }));

  it("takes a finished ticket up again for a follow-up", () =>
    db.fixture(async () => {
      const made = await call("ticket_create", { title: "Report" });
      await call("ticket_update", { id: made.ticket.id, status: "done" });
      const again = await call("ticket_update", {
        id: made.ticket.id,
        description: "Add prices",
        work_now: true,
      });
      expect(again).toMatchObject({ started: true, ticket: { status: "doing" } });
      const closed = await call("ticket_update", {
        id: made.ticket.id,
        status: "done",
        work_now: true,
      });
      expect(closed.started).toBe(false);
    }));

  it("puts the files sent in chat on the ticket once, where its run finds them", () =>
    db.fixture(async () => {
      const artifact = await db.prisma.artifact.create({
        data: {
          spaceId: ctx.run.spaceId,
          botId: ctx.bot.id,
          userId: ctx.run.userId,
          name: "prices.csv",
          mimeType: "text/csv",
          size: 12,
          hash: "hash",
          storageKey: "prices",
        },
      });
      const file: MessageBlock = {
        kind: "file",
        artifactId: artifact.id,
        name: "prices.csv",
        mimeType: "text/csv",
        size: 12,
      };
      const message = await db.prisma.$transaction((tx) =>
        createThreadMessageInTransaction(tx, {
          threadId: ctx.thread.id,
          role: "user",
          blocks: [{ kind: "text", text: "Compare these" }, file],
        }),
      );
      const withFile = {
        ...ctx,
        run: { ...ctx.run, sourceMessageId: message.id },
      } as unknown as RunContext;
      const made = await call("ticket_create", { title: "Compare", work_now: true }, withFile);
      await call("ticket_update", { id: made.ticket.id, priority: "high" }, withFile);
      const comments = await db.prisma.ticketComment.findMany({
        where: { ticketId: made.ticket.id },
      });
      expect(comments.map((comment) => parseTicketAttachments(comment.attachments))).toEqual([
        [file],
      ]);
      expect(comments[0]!.authorUserId).toBe(ctx.run.userId);
      // What `ticket_get` lists for the background run and copies onto its computer.
      const listed = await listTicketFiles(db.prisma, {
        spaceId: ctx.run.spaceId,
        userId: ctx.run.userId,
        ticketId: made.ticket.id,
      });
      expect(listed.map((found) => found.name)).toEqual(["prices.csv"]);
    }));

  it.each(["review", "done", "blocked"])("reports a move to %s once", (status) =>
    db.fixture(async () => {
      const { ticket } = await call("ticket_create", { title: "Report" });
      const worker = await ticketRun(ticket.id);
      await call("ticket_comment", { id: ticket.id, body: "Key is s3cret-value." }, worker);
      await call("ticket_update", { id: ticket.id, status }, worker);
      const text = `Key is [redacted].\n\n[Report](/app/board?ticket=${ticket.id})`;
      expect((await report(worker.run.id)).map((sent) => sent.toLowerCase())).toEqual([
        text.toLowerCase(),
      ]);
      expect(await report(worker.run.id)).toHaveLength(1);
    }),
  );

  it("reports a failed run", () =>
    db.fixture(async () => {
      const { ticket } = await call("ticket_create", { title: "Report" });
      const worker = await ticketRun(ticket.id);
      expect(await report(worker.run.id, "failed")).toEqual([
        `I couldn't finish [Report](/app/board?ticket=${ticket.id}).`,
      ]);
    }));

  it("stays quiet when there is no news for the chat", () =>
    db.fixture(async () => {
      const { ticket } = await call("ticket_create", { title: "Report" });
      const unchanged = await ticketRun(ticket.id);
      expect(await report(unchanged.run.id)).toEqual([]);
      expect(await report(unchanged.run.id, "cancelled")).toEqual([]);

      const filed = await call("ticket_create", { title: "Filed" }, inTrigger("routine"));
      const routineWork = await ticketRun(filed.ticket.id);
      await call("ticket_update", { id: filed.ticket.id, status: "done" }, routineWork);
      expect(await report(routineWork.run.id)).toEqual([]);

      const asking = await ticketRun(ticket.id);
      await call("ticket_update", { id: ticket.id, status: "blocked" }, asking);
      await db.prisma.$transaction((tx) =>
        createThreadMessageInTransaction(tx, {
          threadId: ctx.thread.id,
          role: "bot",
          blocks: [{ kind: "ask", text: "Which one?" } as MessageBlock],
          botId: ctx.bot.id,
          runId: asking.run.id,
        }),
      );
      expect(await report(asking.run.id)).toEqual([]);
    }));
});

function wakesAssignee(change: unknown): change is { ticketId: string } {
  return (change as { wakeAssignee?: boolean }).wakeAssignee === true;
}
