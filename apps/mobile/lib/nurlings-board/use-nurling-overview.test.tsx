// @vitest-environment jsdom

import { useIsFocused } from "expo-router";
import { act } from "react";
import type { Root } from "react-dom/client";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { MobileArtifactSummary } from "../artifacts/artifacts";
import { queryClient } from "../query/query";
import { useNurlingTasks } from "./use-nurling-tasks";
import { useNewestVersion, useRecentWork } from "./use-recent-work";

const { rpc, state, signals } = vi.hoisted(() => ({
  rpc: vi.fn(),
  state: { foreground: true },
  signals: new Map<string, () => unknown>(),
}));
vi.mock("../api/api", () => ({
  rpc,
  currentApiBase: () => "https://api.example",
  selectedSpaceId: () => "space-a",
  captureApiRequestContext: async () => ({
    apiBase: "https://api.example",
    sessionGeneration: 0,
    headers: { "x-rakazo-space-id": "space-a" },
  }),
}));
vi.mock("../api/session", () => ({ currentSessionGeneration: () => 0 }));
vi.mock("../api/roster-signals", () => ({
  useSpaceChanges: (kind: string, onChange: () => unknown) => void signals.set(kind, onChange),
}));
vi.mock("../platform/app-foreground", () => ({ useAppForeground: () => state.foreground }));

const AT = "2026-01-01T00:00:00.000Z";
const ticket = (id: string, overrides: object = {}) => ({
  id,
  status: "doing",
  updatedAt: AT,
  workingBotId: null,
  ...overrides,
});
const file = (id: string, versionCount = 1) =>
  ({ id, createdAt: AT, versionCount, version: versionCount }) as MobileArtifactSummary;

let answers: Record<string, unknown>;
let root: Root;
const calls = (proc: string) => rpc.mock.calls.filter(([name]) => name === proc);
const wait = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));

/** Runs a hook on a screen, and again on each call. `at()` is what it last returned. */
function show<T>(hook: () => T) {
  let last: T;
  function Screen() {
    last = hook();
    return null;
  }
  return {
    at: () => last,
    render: async () => {
      await act(async () => root.render(<Screen />));
      await wait(20);
    },
  };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.mocked(useIsFocused).mockReturnValue(true);
  state.foreground = true;
  answers = { "pages/list": { items: [] }, "artifacts/listSpace": { items: [] } };
  rpc.mockReset().mockImplementation(async (proc: string) => {
    if (answers[proc] instanceof Error) throw answers[proc];
    return answers[proc];
  });
  root = createRoot(document.createElement("div"));
});
afterEach(async () => {
  await act(async () => root.unmount());
  queryClient.clear();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("lists what needs the user before what is in progress, three at most", async () => {
  answers["tickets/list"] = {
    tickets: [
      ticket("a"),
      ticket("todo", { status: "todo" }),
      ticket("review", { status: "review" }),
      ticket("blocked", { status: "blocked" }),
      ticket("b"),
    ],
  };
  const tasks = show(() => useNurlingTasks("bot-1", vi.fn()));
  await tasks.render();
  expect(tasks.at().current.map(({ id }) => id)).toEqual(["review", "blocked", "a"]);
  expect(calls("tickets/list")[0]?.[1]).toEqual({ assigneeBotId: "bot-1" });
});

it("knows a Nurling has tickets when none is current", async () => {
  answers["tickets/list"] = { tickets: [ticket("done", { status: "done" })] };
  const tasks = show(() => useNurlingTasks("bot-1", vi.fn()));
  await tasks.render();
  expect(tasks.at()).toMatchObject({ hasTickets: true, current: [] });
});

it("reports a refused approval and reads the list again", async () => {
  answers["tickets/list"] = { tickets: [ticket("review", { status: "review" })] };
  answers["tickets/approve"] = new Error("Not in review");
  const failed = vi.fn();
  const tasks = show(() => useNurlingTasks("bot-1", failed));
  await tasks.render();
  const before = calls("tickets/list").length;
  await act(async () => void tasks.at().approve.run("review"));
  await wait(20);
  expect(calls("tickets/approve")[0]?.[1]).toEqual({ id: "review" });
  expect(failed).toHaveBeenCalledOnce();
  expect(calls("tickets/list").length).toBeGreaterThan(before);
});

it.each(["the background", "another screen"])(
  "keeps reading while a run works, until the user is in %s",
  async (away) => {
    answers["tickets/list"] = { tickets: [ticket("a", { workingBotId: "bot-1" })] };
    const tasks = show(() => useNurlingTasks("bot-1", vi.fn()));
    await tasks.render();
    const before = calls("tickets/list").length;
    await wait(5_100);
    await wait(5_100);
    expect(calls("tickets/list")).toHaveLength(before + 2);
    if (away === "the background") state.foreground = false;
    else vi.mocked(useIsFocused).mockReturnValue(false);
    await tasks.render();
    const paused = calls("tickets/list").length;
    await wait(20_000);
    expect(calls("tickets/list")).toHaveLength(paused);
  },
);

it("asks only for files the Nurling made, and keeps them when pages cannot be read", async () => {
  answers["pages/list"] = new Error("offline");
  answers["artifacts/listSpace"] = { items: [file("chart")] };
  const work = show(() => useRecentWork("bot-1"));
  await work.render();
  expect(calls("artifacts/listSpace")[0]?.[1]).toMatchObject({ botId: "bot-1", madeByBots: true });
  expect(work.at().map(({ id }) => id)).toEqual(["chart"]);
});

it("draws the newest version of a file, and looks nothing up for a single one", async () => {
  answers["artifacts/listVersions"] = [file("v2"), file("v1")];
  const single = show(() => useNewestVersion(file("only")));
  await single.render();
  expect(single.at()?.id).toBe("only");
  expect(calls("artifacts/listVersions")).toHaveLength(0);
  const versioned = show(() => useNewestVersion(file("v1", 2)));
  await versioned.render();
  expect(versioned.at()?.id).toBe("v2");
});

it("looks up a version made while the screen is open", async () => {
  let listed = file("v1", 2);
  answers["artifacts/listVersions"] = [file("v2"), file("v1")];
  const newest = show(() => useNewestVersion(listed));
  await newest.render();
  listed = file("v1", 3);
  answers["artifacts/listVersions"] = [file("v3"), file("v2"), file("v1")];
  await newest.render();
  expect(newest.at()?.id).toBe("v3");
});

it("reads again after a read that was already under way when something changed", async () => {
  const slow = (answer: unknown) =>
    new Promise((resolve) => setTimeout(() => resolve(answer), 1_000));
  answers["tickets/list"] = slow({ tickets: [ticket("a")] });
  const tasks = show(() => useNurlingTasks("bot-1", vi.fn()));
  await tasks.render();
  await act(async () => void signals.get("board")?.());
  answers["tickets/list"] = { tickets: [ticket("a", { status: "review" })] };
  await wait(1_100);
  expect(tasks.at().current[0]?.status).toBe("review");
});
