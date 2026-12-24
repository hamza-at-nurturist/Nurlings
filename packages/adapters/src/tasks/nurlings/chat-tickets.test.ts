import { describe, expect, it } from "vitest";
import { answersPersonInOwnChat, chatTicketGuidance } from "./chat-tickets.js";
import { ticketResultText } from "./chat-tickets.prompt.js";

const ownChat = {
  trigger: "user",
  botId: "bot-1",
  threadBotId: "bot-1",
  ownerStartedRun: true,
  voiceCall: false,
  outsideChat: false,
  privateMemberUserId: null,
};
const tools = ["board_tickets", "ticket_create", "ticket_update"].map((name) => ({ name }));

describe("organizing chat requests", () => {
  it("applies while answering a person in the Nurling's own chat", () => {
    expect(chatTicketGuidance(ownChat, tools)).toBeTruthy();
    expect(answersPersonInOwnChat({ ...ownChat, trigger: "follow_up" })).toBe(true);
  });

  it.each([
    ["a ticket run", { trigger: "tickets" }],
    ["a routine", { trigger: "routine" }],
    ["another Nurling's message", { trigger: "bot_message" }],
    ["a follow-up no person asked for", { trigger: "follow_up", ownerStartedRun: false }],
    ["a group, a side chat or a helper", { threadBotId: null }],
    ["a call", { voiceCall: true }],
    ["a connected chat app", { outsideChat: true }],
    ["a member's private chat", { privateMemberUserId: "user-2" }],
  ])("does not apply to %s", (_name, turn) => {
    expect(chatTicketGuidance({ ...ownChat, ...turn }, tools)).toBeUndefined();
  });

  it("does not apply without the ticket tools", () => {
    expect(chatTicketGuidance(ownChat, [{ name: "shell" }])).toBeUndefined();
  });
});

describe("the result message", () => {
  const ticket = { id: "t-1", title: "Report [draft]" };
  const link = "[Report \\[draft\\]](/app/board?ticket=t-1)";

  it("shows the comment and the link", () => {
    expect(ticketResultText({ ticket, failed: false, comment: "Ready. " })).toBe(
      `Ready.\n\n${link}`,
    );
  });

  it("names another Nurling that did the work", () => {
    expect(ticketResultText({ ticket, failed: true, worker: "Scout" })).toBe(
      `Scout: I couldn't finish ${link}.`,
    );
  });

  it("cuts a long comment between paragraphs", () => {
    const text = ticketResultText({
      ticket,
      failed: false,
      comment: `Short start.\n\n${"x".repeat(600)}`,
    });
    expect(text).toBe(`Short start.\n\n${link}`);
  });
});
