import { ticketPath } from "@rakazo/core/nurlings-board";
import { escapeMarkdownLabel } from "./markdown-label.js";

/** For a turn that answers a person in the Nurling's own chat, while it can create tickets. */
export const CHAT_TICKET_GUIDANCE = [
  "Organize what the user asks for into Board tickets yourself, without asking whether to.",
  "A ticket is work that takes several steps or ends in something to deliver, such as a report, a file, a page, a campaign, or research that needs a conclusion. Questions, quick lookups, opinions, conversation, and one small action you can finish now stay in this chat, with no ticket. So does work the user asks you to do right here.",
  "Before creating one, check board_tickets. When a message adds to, corrects or answers a ticket that is open or that you just finished, use ticket_update on it instead of creating another. Unrelated pieces of work get their own tickets.",
  "Name the ticket after its outcome. Write a description that stands on its own: the goal, every detail and decision from this chat that matters, and the names of files the user sent. When you add to a ticket, keep what its description already says.",
  "Set work_now on a ticket you own to start the work in the background. The user can keep chatting meanwhile. When the result says started, do none of that work in this turn: reply with one short line that links the ticket as [its title](its link). Its result is posted here when it is ready, so do not promise to report back or check on it.",
  "When a request is too unclear to start, ask your question first and create the ticket once it is answered. When the work is for later, leave work_now out.",
].join(" ");

/** What each status means, for a run that works on a ticket. */
export const TICKET_STATUS_GUIDANCE =
  "Set the ticket to doing when you start. Set it to review only when there is a result for the user to check, to done when nothing needs checking, and to blocked when you cannot go on without the user. Just before that last status change, add one comment that says in a sentence or two what you made, found or need: it may be all the user reads.";

export const WORK_NOW_PROPERTY = {
  type: "boolean",
  description:
    "True to start working on this ticket in the background now. Only for a ticket you own, while answering the user in your own chat.",
} as const;

export const WORK_NOT_STARTED =
  "The ticket is saved, but background work was not started: that needs a ticket you own that is open and has no later start, while you answer the user in your own chat.";

const RESULT_COMMENT_CHARS = 500;

/** The start of a comment, cut between paragraphs where it can be. */
function shortened(comment: string): string {
  const text = comment.trim();
  if ([...text].length <= RESULT_COMMENT_CHARS) return text;
  let kept = "";
  for (const paragraph of text.split(/\n\s*\n/)) {
    const next = kept ? `${kept}\n\n${paragraph}` : paragraph;
    if ([...next].length > RESULT_COMMENT_CHARS) break;
    kept = next;
  }
  return kept || `${[...text].slice(0, RESULT_COMMENT_CHARS).join("").trimEnd()}…`;
}

/** The one chat message about a ticket run that ended. */
export function ticketResultText(input: {
  ticket: { id: string; title: string };
  failed: boolean;
  /** The Nurling's latest comment from the run. */
  comment?: string;
  /** Set when another Nurling than the chat's own did the work. */
  worker?: string;
}): string {
  const link = `[${escapeMarkdownLabel(input.ticket.title)}](${ticketPath(input.ticket.id)})`;
  const from = input.worker ? `${escapeMarkdownLabel(input.worker)}: ` : "";
  if (input.failed) return `${from}I couldn't finish ${link}.`;
  const comment = input.comment ? shortened(input.comment) : "";
  return comment ? `${from}${comment}\n\n${link}` : `${from}${link}`;
}
