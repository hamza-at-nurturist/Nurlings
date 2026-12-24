// @vitest-environment jsdom

import type { TicketStatus } from "@rakazo/contracts";
import { act } from "react";
import type { Root } from "react-dom/client";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { TicketIcon } from "./TicketIcon";

let root: Root;
let container: HTMLElement;
const icon = () => container.querySelector("svg")!;
const show = (status: TicketStatus, working = false) =>
  act(() => root.render(<TicketIcon status={status} working={working} />));

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  root = createRoot(container);
});
afterEach(() => act(() => root.unmount()));

it("has its own icon while a Nurling is working, until the ticket is finished", () => {
  show("doing");
  expect(icon().dataset.ticketIcon).toBe("doing");
  show("doing", true);
  expect(icon().dataset.ticketIcon).toBe("working");
  show("done", true);
  expect(icon().dataset.ticketIcon).toBe("done");
});

it("draws the tick for a ticket that finishes on screen, not for one already done", () => {
  // The drawing runs along a path of length one.
  const drawn = () => container.querySelector("path[pathLength]");
  show("done");
  expect(drawn()).toBeNull();
  act(() => root.render(null));
  show("doing", true);
  show("done");
  expect(drawn()).not.toBeNull();
});
