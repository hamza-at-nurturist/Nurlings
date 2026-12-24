import { describe, expect, it } from "vitest";
import { linkedTicketId, ticketPath } from "./ticket-link.js";

describe("ticket links", () => {
  it("round-trips a ticket id", () => {
    expect(linkedTicketId(ticketPath("a b&c"))).toBe("a b&c");
  });

  it.each([
    "/app/board",
    "/app/board?ticket=",
    "/app/boards?ticket=1",
    "https://example.com/app/board?ticket=1",
    "//example.com/app/board?ticket=1",
    "#ticket=1",
  ])("does not take %s for one", (href) => {
    expect(linkedTicketId(href)).toBeUndefined();
  });
});
