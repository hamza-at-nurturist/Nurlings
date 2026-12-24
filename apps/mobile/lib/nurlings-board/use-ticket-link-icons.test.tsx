// @vitest-environment jsdom

import { QueryClient } from "@tanstack/react-query";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ list: vi.fn(), changed: { run: () => undefined as unknown } }));
vi.mock("../query/query", async () => ({
  queryClient: new (await import("@tanstack/react-query")).QueryClient(),
  rpcQuery: () => ({ queryKey: ["tickets/list"], queryFn: mocks.list }),
}));
vi.mock("../api/roster-signals", () => ({
  useSpaceChanges: (_kind: string, run: () => unknown, enabled: boolean) => {
    if (enabled) mocks.changed.run = run;
  },
}));
const tokens = vi.hoisted(() => ({ statusWorking: "#09f", success: "#0f0" }));
vi.mock("../native/native", () => ({ useMobileTokens: () => tokens }));

import { queryClient } from "../query/query";
import { TICKET_ICON_IMAGES } from "./ticket-icon-images";
import { useTicketLinkIcons } from "./use-ticket-link-icons";

const NONE: string[] = [];
const ONE = ["1", "9"];
let icons: ReturnType<typeof useTicketLinkIcons>;
function Message({ ids }: { ids: string[] }) {
  icons = useTicketLinkIcons(ids);
  return null;
}
const settle = () => act(async () => new Promise((resolve) => setTimeout(resolve, 20)));

it("reads the Board only for a message with ticket links, and follows its changes", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  expect(queryClient).toBeInstanceOf(QueryClient);
  const root = createRoot(document.createElement("div"));
  act(() => root.render(<Message ids={NONE} />));
  await settle();
  expect(mocks.list).not.toHaveBeenCalled();

  mocks.list.mockResolvedValue({ tickets: [{ id: "1", status: "doing", workingBotId: "bot-1" }] });
  act(() => root.render(<Message ids={ONE} />));
  await settle();
  expect([...icons]).toEqual([
    ["1", { iconUri: TICKET_ICON_IMAGES.working, iconTintColor: "#09f" }],
  ]);

  mocks.list.mockResolvedValue({ tickets: [{ id: "1", status: "done", workingBotId: null }] });
  await act(async () => void mocks.changed.run());
  await settle();
  expect(icons.get("1")).toEqual({ iconUri: TICKET_ICON_IMAGES.done, iconTintColor: "#0f0" });
  act(() => root.unmount());
});
