// @vitest-environment jsdom

import type { Bot, TicketListItem } from "@rakazo/contracts";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act } from "react";
import type { Root } from "react-dom/client";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  toast: vi.fn(),
  me: vi.fn(async () => ({ timezone: "UTC" })),
  bots: { list: vi.fn(async () => []) },
  tickets: {
    list: vi.fn(),
    create: vi.fn(),
    approve: vi.fn(),
    update: vi.fn(),
    comment: vi.fn(),
    comments: vi.fn(async () => []),
    events: vi.fn(async () => []),
    files: vi.fn(async () => []),
    runs: vi.fn(async () => []),
  },
}));
const labs = vi.hoisted(() => ({ apps: [{ id: "board" }] as { id: string }[] }));
vi.mock("../../../lib/query/rpc", () => ({
  rpc: api,
  rpcForSpace: () => api,
  createSpaceRpc: () => api,
  selectedSpaceId: () => null,
}));
vi.mock("../../../lib/use-lab", () => ({ useWorkspaceApps: () => labs.apps }));
vi.mock("../../../lib/auth/auth", () => ({
  authClient: { useSession: () => ({ data: { user: { id: "user-1", name: "Ada" } } }) },
}));
vi.mock("../../../lib/locale/relative-time", () => ({ formatRelativeTime: () => "5m ago" }));
// Avatars draw with browser APIs jsdom lacks.
vi.mock("@rakazo/ui-web", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@rakazo/ui-web")>()),
  BotAvatar: () => null,
  toast: { error: api.toast },
}));
vi.mock("../TicketModal/TicketModal", () => ({
  TicketModal: (props: { ticket: { id: string } }) => (
    <div role="dialog" data-testid="ticket-modal" data-ticket={props.ticket.id} />
  ),
}));

import { PanelTasks } from "./PanelTasks";
import { useTicketLinks } from "./ticket-links";

const bot = { id: "bot-1", name: "Chief", color: "#7c3aed", status: "idle" } as unknown as Bot;
const ticket = (id: string, overrides: Partial<TicketListItem> = {}) =>
  ({
    id,
    ref: `NUR-${id}`,
    title: `Task ${id}`,
    description: null,
    status: "todo",
    priority: "normal",
    assigneeBotId: "bot-1",
    needsUser: false,
    lastComment: null,
    workingBotId: null,
    fileCount: 0,
    startAt: null,
    dueAt: null,
    createdAt: "2026-10-25T12:00:00.000Z",
    updatedAt: "2026-10-25T12:00:00.000Z",
    ...overrides,
  }) as TicketListItem;

let root: Root;
let aside: HTMLElement;
let onClose: ReturnType<typeof vi.fn>;

const $ = (selector: string) => document.querySelector<HTMLElement>(selector);
const byId = (id: string) => $(`[data-testid="${id}"]`);
const button = (name: string, scope: ParentNode = document) =>
  [...scope.querySelectorAll("button")].find(
    (item) => item.getAttribute("aria-label") === name || item.textContent === name,
  ) as HTMLButtonElement;
const settle = () => act(async () => new Promise((resolve) => setTimeout(resolve, 20)));
async function click(target: HTMLElement) {
  act(() => target.click());
  await settle();
}
async function type(text: string, scope: ParentNode = document) {
  const input = scope.querySelector<HTMLInputElement>('[data-testid="panel-task-add"]')!;
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, text);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  act(() => input.form!.requestSubmit());
  await settle();
  return input;
}
function pressEscape(target: Element) {
  const event = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
  act(() => {
    target.dispatchEvent(event);
  });
  return event;
}
async function show(tickets: TicketListItem[], shown = bot) {
  api.tickets.list.mockResolvedValue({ tickets });
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <PanelTasks bot={shown} onClose={onClose as () => void} />
      </QueryClientProvider>,
    ),
  );
  await settle();
}
async function openTask(id: string) {
  await click(byId(`panel-task-${id}`)!.querySelector("button")!);
  await vi.waitFor(() => expect(byId("panel-task-view")).not.toBeNull());
  await settle();
}

beforeEach(() => {
  vi.clearAllMocks();
  labs.apps = [{ id: "board" }];
  onClose = vi.fn();
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  aside = document.createElement("aside");
  aside.dataset.testid = "side-panel";
  const body = document.createElement("div");
  aside.append(body);
  document.body.append(aside);
  root = createRoot(body);
});
afterEach(() => {
  act(() => root.unmount());
  aside.remove();
});

describe("a ticket link in chat", () => {
  const showPanel = vi.fn();
  const navigate = vi.fn();
  function Chat() {
    useTicketLinks(bot, showPanel, navigate);
    return (
      <>
        <a href="/app/board?ticket=1">Mine</a>
        <a href="/app/board?ticket=elsewhere">Elsewhere</a>
        <a href="/app/board">Board</a>
        <PanelTasks bot={bot} />
      </>
    );
  }
  /** Follows a link and says whether the app took it over from the browser. */
  function followLink(href: string, init: MouseEventInit = {}) {
    const event = new MouseEvent("click", { bubbles: true, cancelable: true, ...init });
    act(() => void aside.querySelector(`a[href="${href}"]`)!.dispatchEvent(event));
    return event.defaultPrevented;
  }
  async function showChat() {
    api.tickets.list.mockResolvedValue({ tickets: [ticket("1")] });
    await act(async () =>
      root.render(
        <QueryClientProvider client={new QueryClient()}>
          <Chat />
        </QueryClientProvider>,
      ),
    );
    await settle();
  }

  it("opens the Nurling's own ticket in its panel", async () => {
    await showChat();
    expect(followLink("/app/board?ticket=1")).toBe(true);
    await vi.waitFor(() => expect(byId("panel-task-view")).not.toBeNull());
    expect(showPanel).toHaveBeenCalledOnce();
    expect(navigate).not.toHaveBeenCalled();
  });

  it("opens any other ticket on the Board", async () => {
    await showChat();
    expect(followLink("/app/board?ticket=elsewhere")).toBe(true);
    await vi.waitFor(() =>
      expect(navigate).toHaveBeenCalledExactlyOnceWith("/app/board?ticket=elsewhere"),
    );
    expect(showPanel).not.toHaveBeenCalled();
  });

  it("leaves other links and new tabs to the browser", async () => {
    await showChat();
    expect(followLink("/app/board")).toBe(false);
    expect(followLink("/app/board?ticket=1", { metaKey: true })).toBe(false);
    expect(showPanel).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });
});

describe("the section", () => {
  it("renders and requests nothing with the Board off", async () => {
    labs.apps = [];
    await show([ticket("1")]);
    expect(byId("panel-tasks")).toBeNull();
    expect(api.tickets.list).not.toHaveBeenCalled();
  });

  it("asks for this Nurling's tickets and shows only what needs you and what is working", async () => {
    await show([
      ticket("1"),
      ticket("2", { status: "doing" }),
      ticket("3", { status: "blocked" }),
      ticket("4", { status: "done" }),
    ]);
    expect(api.tickets.list.mock.calls[0]![0]).toEqual({ assigneeBotId: "bot-1" });
    expect(byId("panel-tasks-needsYou")!.textContent).toContain("Task 3");
    expect(byId("panel-tasks-working")!.textContent).toContain("Task 2");
    expect(byId("panel-task-1")).toBeNull();
    expect(byId("panel-task-4")).toBeNull();
  });

  it("is a heading and the field without tickets", async () => {
    await show([]);
    expect(byId("panel-task-add")).not.toBeNull();
    expect(button("Tasks")).toBeUndefined();
  });

  it("caps a group at five, and the list shows every one", async () => {
    await show(Array.from({ length: 7 }, (_, i) => ticket(String(i), { status: "doing" })));
    expect(byId("panel-tasks-working")!.querySelectorAll("li")).toHaveLength(5);
    await click(button("Tasks"));
    expect(byId("panel-task-list")!.querySelectorAll("li")).toHaveLength(7);
  });

  it("creates a ticket this Nurling owns and empties the field", async () => {
    await show([]);
    api.tickets.create.mockResolvedValue(ticket("9"));
    const input = await type("Write the report");
    expect(api.tickets.create).toHaveBeenCalledWith({
      title: "Write the report",
      assigneeBotId: "bot-1",
    });
    expect(input.value).toBe("");
  });

  it("keeps the text and says why when creating fails", async () => {
    await show([]);
    api.tickets.create.mockRejectedValue(new Error("nope"));
    const input = await type("Write the report");
    expect(input.value).toBe("Write the report");
    expect(api.toast).toHaveBeenCalled();
  });

  it("approves a ticket in review from its row", async () => {
    await show([ticket("1", { status: "review" })]);
    api.tickets.approve.mockResolvedValue({});
    await click(button("Approve"));
    expect(api.tickets.approve).toHaveBeenCalledWith({ id: "1" });
    expect(byId("panel-layer")).toBeNull();
  });
});

describe("the list and a task", () => {
  it("folds Resolved with its count", async () => {
    await show([ticket("1", { status: "done" }), ticket("2", { status: "closed" })]);
    await click(button("Tasks"));
    const resolved = byId("panel-tasks-resolved")!;
    expect(resolved.textContent).toContain("Resolved2");
    expect(byId("panel-task-1")).toBeNull();
    await click(resolved.querySelector("button")!);
    expect(byId("panel-task-1")).not.toBeNull();
  });

  it("covers the panel, makes it inert, and Escape goes back one screen at a time", async () => {
    await show([ticket("1", { status: "doing" })]);
    await click(button("Tasks"));
    expect(aside.firstElementChild!.hasAttribute("inert")).toBe(true);
    await click(byId("panel-task-list")!.querySelector<HTMLElement>("li button")!);
    await vi.waitFor(() => expect(byId("panel-task-view")).not.toBeNull());
    expect(pressEscape(byId("panel-layer")!).defaultPrevented).toBe(true);
    expect(byId("panel-task-view")).toBeNull();
    expect(byId("panel-task-list")).not.toBeNull();
    pressEscape(document.body);
    expect(byId("panel-layer")).toBeNull();
    expect(aside.firstElementChild!.hasAttribute("inert")).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("goes from a task opened in the section straight back to the panel", async () => {
    await show([ticket("1", { status: "doing" })]);
    await openTask("1");
    await click(button("Back", byId("panel-layer")!));
    expect(byId("panel-layer")).toBeNull();
  });

  it("moves to the next and previous task", async () => {
    await show([ticket("1", { status: "review" }), ticket("2", { status: "doing" })]);
    await openTask("1");
    expect(button("Previous task").disabled).toBe(true);
    await click(button("Next task"));
    expect(byId("panel-layer")!.getAttribute("aria-label")).toBe("Task 2");
    expect(button("Next task").disabled).toBe(true);
    await click(button("Previous task"));
    expect(byId("panel-layer")!.getAttribute("aria-label")).toBe("Task 1");
  });

  it("replies and approves on the open ticket", async () => {
    await show([ticket("1", { status: "review" })]);
    api.tickets.comment.mockResolvedValue({
      id: "c1",
      ticketId: "1",
      body: "Looks good",
      authorBotId: null,
      authorUserId: "user-1",
      createdAt: "2026-10-25T12:05:00.000Z",
    });
    api.tickets.approve.mockResolvedValue({});
    await openTask("1");
    const box = $('textarea[aria-label="Reply"]') as HTMLTextAreaElement;
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(
        box,
        "Looks good",
      );
      box.dispatchEvent(new Event("input", { bubbles: true }));
    });
    act(() => box.form!.requestSubmit());
    await settle();
    expect(api.tickets.comment).toHaveBeenCalledWith({ ticketId: "1", body: "Looks good" });
    expect(byId("ticket-activity")!.textContent).toContain("Looks good");
    await click(byId("panel-task-approve")!);
    expect(api.tickets.approve).toHaveBeenCalledWith({ id: "1" });
  });

  it("opens the full ticket window", async () => {
    await show([ticket("1", { status: "doing" })]);
    await openTask("1");
    await click(button("Open full ticket"));
    expect(byId("ticket-modal")!.dataset.ticket).toBe("1");
    // Escape belongs to the window on top, even before it takes focus.
    pressEscape(document.body);
    pressEscape(button("Open full ticket"));
    expect(byId("panel-task-view")).not.toBeNull();
  });

  it("starts over on another Nurling", async () => {
    await show([ticket("1", { status: "doing" })]);
    await openTask("1");
    await show([], { ...bot, id: "bot-2" });
    expect(byId("panel-layer")).toBeNull();
    expect(api.tickets.list.mock.lastCall![0]).toEqual({ assigneeBotId: "bot-2" });
  });
});
