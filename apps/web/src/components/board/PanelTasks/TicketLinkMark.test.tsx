// @vitest-environment jsdom

import { TicketLinkMarkContext } from "@rakazo/chat-ui/link-marks";
import { ChatMarkdown } from "@rakazo/chat-ui/web";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act } from "react";
import type { Root } from "react-dom/client";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({ tickets: { list: vi.fn() } }));
vi.mock("../../../lib/query/rpc", () => ({
  rpc: api,
  rpcForSpace: () => api,
  createSpaceRpc: () => api,
  selectedSpaceId: () => null,
}));
vi.mock("../../../lib/auth/auth", () => ({
  authClient: { useSession: () => ({ data: { user: { id: "user-1", name: "Ada" } } }) },
}));

import { TicketLinkMark } from "./TicketLinkMark";

let root: Root;
let container: HTMLElement;
let client: QueryClient;
const icons = () =>
  [...container.querySelectorAll("a [data-ticket-icon]")].map((icon) => [
    icon.getAttribute("data-ticket-icon"),
    icon.getAttribute("aria-label"),
  ]);
const settle = () => act(async () => new Promise((resolve) => setTimeout(resolve, 20)));
async function show(markdown: string) {
  await act(async () =>
    root.render(
      <QueryClientProvider client={client}>
        <TicketLinkMarkContext value={TicketLinkMark}>
          <ChatMarkdown>{markdown}</ChatMarkdown>
        </TicketLinkMarkContext>
      </QueryClientProvider>,
    ),
  );
  await settle();
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  client = new QueryClient();
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  client.clear();
  container.remove();
});

it("shows where each linked ticket stands now, from one read", async () => {
  api.tickets.list.mockResolvedValue({
    tickets: [
      { id: "1", status: "doing", workingBotId: "bot-1" },
      { id: "2", status: "review", workingBotId: null },
    ],
  });
  await show("On [Compare](/app/board?ticket=1) and [Tidy](/app/board?ticket=2)");
  expect(icons()).toEqual([
    ["working", "In progress"],
    ["review", "In review"],
  ]);
  expect(api.tickets.list).toHaveBeenCalledOnce();

  api.tickets.list.mockResolvedValue({
    tickets: [
      { id: "1", status: "done", workingBotId: null },
      { id: "2", status: "blocked", workingBotId: null },
    ],
  });
  await act(async () => client.invalidateQueries());
  await settle();
  expect(icons().map(([icon]) => icon)).toEqual(["done", "blocked"]);
});

it("leaves a link to a ticket the Board does not list plain", async () => {
  api.tickets.list.mockResolvedValue({ tickets: [] });
  await show("See [Gone](/app/board?ticket=9)");
  expect(container.querySelector("a")!.textContent).toBe("Gone");
  expect(icons()).toEqual([]);
});

it("reads nothing for a message without ticket links", async () => {
  await show("See [the Board](/app/board) and [a site](https://example.com)");
  expect(api.tickets.list).not.toHaveBeenCalled();
});
