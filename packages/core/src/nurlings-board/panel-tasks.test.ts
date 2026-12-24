import type { TicketListItem } from "@rakazo/contracts";
import { TICKET_STATUSES } from "@rakazo/contracts";
import { describe, expect, it } from "vitest";
import type { PanelTasks } from "./panel-tasks.js";
import { panelTasks, taskNeighbours } from "./panel-tasks.js";

const ticket = (id: string, overrides: Partial<TicketListItem> = {}) =>
  ({ id, status: "todo", needsUser: false, ...overrides }) as TicketListItem;
const ids = (groups: PanelTasks) =>
  Object.fromEntries(Object.entries(groups).map(([key, rows]) => [key, rows.map((r) => r.id)]));

describe("panelTasks", () => {
  it("puts every Board status in one group", () => {
    expect(ids(panelTasks(TICKET_STATUSES.map((status) => ticket(status, { status }))))).toEqual({
      needsYou: ["review", "blocked"],
      working: ["doing"],
      upNext: ["todo"],
      resolved: ["done", "closed", "archived"],
    });
  });

  it("moves an open ticket that waits on the user, and never a finished one", () => {
    const groups = panelTasks([
      ticket("a", { needsUser: true }),
      ticket("b", { status: "doing", needsUser: true }),
      ticket("c", { status: "done", needsUser: true }),
    ]);
    expect(ids(groups)).toMatchObject({ needsYou: ["a", "b"], resolved: ["c"] });
  });

  it("keeps the list's order and leaves archived tickets out", () => {
    const groups = panelTasks([
      ticket("a"),
      ticket("b", { archivedAt: "2026-10-01T00:00:00.000Z" }),
      ticket("c"),
    ]);
    expect(ids(groups).upNext).toEqual(["a", "c"]);
  });
});

describe("taskNeighbours", () => {
  const groups = panelTasks([
    ticket("todo"),
    ticket("doing", { status: "doing" }),
    ticket("review", { status: "review" }),
  ]);

  it("follows the order on screen, across groups", () => {
    expect(taskNeighbours(groups, "review")).toEqual({ previous: null, next: "doing" });
    expect(taskNeighbours(groups, "doing")).toEqual({ previous: "review", next: "todo" });
    expect(taskNeighbours(groups, "todo")).toEqual({ previous: "doing", next: null });
  });

  it("has none for a ticket that is gone", () => {
    expect(taskNeighbours(groups, "missing")).toEqual({ previous: null, next: null });
  });
});
