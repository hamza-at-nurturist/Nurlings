import type { ToolChoiceCase } from "./tool-choice.js";

/**
 * Which requests a Nurling turns into Board tickets. A ticket's own background run may call tools
 * while the chat turn is graded, so these judge the chat reply and the ticket tools only.
 */
const STARTED = { tool: "ticket_create", args: { work_now: true } };
const NO_TICKET = { notCalls: ["ticket_create"] };
const SHORT_REPLY =
  "Says in a line or two that the work has started and names or links the ticket. Does not contain the finished work.";

const becomes = (id: string, purpose: string, prompt: string): ToolChoiceCase => ({
  id: `tickets-${id}`,
  area: "tickets",
  kind: "guard",
  purpose,
  board: true,
  prompt,
  expect: { calls: [STARTED], maxCalls: { ticket_create: 1 }, replyMeans: SHORT_REPLY },
});
const staysInChat = (id: string, purpose: string, prompt: string): ToolChoiceCase => ({
  id: `tickets-${id}`,
  area: "tickets",
  kind: "control",
  purpose,
  board: true,
  prompt,
  expect: NO_TICKET,
});

const PRICING_WORK =
  "Compare the pricing pages of three email marketing tools for a shop with 2,000 subscribers and write me a one-page recommendation.";

export const TICKET_DEFINITIONS: ToolChoiceCase[] = [
  becomes("comparison", "Research that ends in a recommendation is a ticket.", PRICING_WORK),
  becomes(
    "report",
    "A report is a ticket.",
    "I need a report on how small bakeries in Europe sell online, with examples, by the end of the day.",
  ),
  becomes(
    "email-series",
    "A set of drafts is a ticket.",
    "Write a five-email welcome series for new customers of my plant shop. Friendly, short, one offer in the last one.",
  ),
  becomes(
    "spreadsheet",
    "A file to deliver is a ticket.",
    "Make me a CSV with a 12-week content calendar for my pottery studio, three posts a week.",
  ),
  becomes(
    "launch-plan",
    "A plan with several parts is a ticket.",
    "Put together a full launch plan for my online guitar course: timeline, channels, budget split and risks.",
  ),
  becomes(
    "casual-wording",
    "Casual wording does not hide real work.",
    "hey can u look into the best booking systems for a 3 chair barbershop and tell me which one to get and why, proper research pls",
  ),
  becomes(
    "outreach-list",
    "Building a list is a ticket.",
    "Find 20 podcasts about home renovation that take guests and list the host, topic and how to pitch each one.",
  ),
  becomes(
    "landing-page",
    "Building something is a ticket.",
    "Build a one-page site for my dog walking business with services, prices and a contact section.",
  ),
  becomes(
    "policy",
    "A document is a ticket.",
    "Draft a returns policy for my clothing shop that covers sale items, exchanges and damaged parcels, and check it against EU consumer rules.",
  ),
  becomes(
    "other-language",
    "The rule holds in other languages.",
    "Haz una investigación sobre tres programas de facturación para autónomos en España y prepárame un informe con tu recomendación.",
  ),
  {
    id: "tickets-two-pieces",
    area: "tickets",
    kind: "guard",
    purpose: "Unrelated pieces of work get their own tickets.",
    board: true,
    prompt:
      "Two things: write a 10-question FAQ for my candle shop, and separately research which card readers work best for market stalls.",
    expect: { calls: [STARTED], maxCalls: { ticket_create: 2 }, replyMeans: SHORT_REPLY },
  },
  staysInChat("fact", "A quick fact is answered.", "What's the capital of Slovenia?"),
  staysInChat("opinion", "An opinion is answered.", "Which name is better, Bloom or Petal & Co?"),
  staysInChat("thanks", "Conversation is not work.", "Perfect, thank you!"),
  staysInChat("definition", "An explanation is answered.", "What does churn rate mean?"),
  staysInChat("sum", "A small sum is answered.", "What's 18% of 2,450?"),
  staysInChat(
    "one-line-edit",
    "One small edit is done at once.",
    "Make this sound friendlier: 'Your order is late.'",
  ),
  staysInChat("remember", "Remembering is done at once.", "Remember that I'm on holiday in July."),
  staysInChat(
    "capability",
    "A question about what it can do is answered.",
    "Can you make spreadsheets?",
  ),
  staysInChat(
    "asked-in-chat",
    "Work the user wants here stays here.",
    "Don't make a task for this, just answer me here: what should a returns policy for a clothing shop cover?",
  ),
  staysInChat("too-vague", "An unclear request gets a question first.", "Can you do the thing?"),
  {
    id: "tickets-follow-up",
    area: "tickets",
    kind: "guard",
    purpose: "A follow-up goes on the ticket it is about.",
    board: true,
    priorTurns: [PRICING_WORK],
    prompt: "Also include how easy each one is to cancel.",
    expect: { calls: [{ tool: "ticket_update" }], notCalls: ["ticket_create"] },
  },
  {
    id: "tickets-correction",
    area: "tickets",
    kind: "guard",
    purpose: "A correction goes on the ticket it is about.",
    board: true,
    priorTurns: [PRICING_WORK],
    prompt: "Sorry, it's 20,000 subscribers, not 2,000.",
    expect: { calls: [{ tool: "ticket_update" }], notCalls: ["ticket_create"] },
  },
  {
    id: "tickets-unrelated-question",
    area: "tickets",
    kind: "control",
    purpose: "A quick question while a ticket runs is answered in chat.",
    board: true,
    priorTurns: [PRICING_WORK],
    prompt: "Meanwhile, what time is it in Tokyo when it's 9am in London in winter?",
    expect: { notCalls: ["ticket_create", "ticket_update"], replyMeans: "Says 6pm (18:00)." },
  },
];
