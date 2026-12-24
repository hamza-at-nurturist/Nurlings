import { TICKET_STATUSES } from "@rakazo/contracts";
import { describe, expect, it } from "vitest";
import { TICKET_ICON_SHAPES, ticketIcon } from "./ticket-icon.js";

describe("ticketIcon", () => {
  it("is the status while nobody is working", () => {
    for (const status of TICKET_STATUSES) expect(ticketIcon(status)).toBe(status);
  });

  it("shows work on any open ticket, and never on a finished one", () => {
    for (const status of ["todo", "doing", "review", "blocked"] as const)
      expect(ticketIcon(status, true)).toBe("working");
    for (const status of ["done", "closed", "archived"] as const)
      expect(ticketIcon(status, true)).toBe(status);
  });

  it("tells every status apart by shape", () => {
    const shapes = Object.values(TICKET_ICON_SHAPES).map((shape) => JSON.stringify(shape));
    expect(new Set(shapes).size).toBe(TICKET_STATUSES.length);
  });
});
