// @vitest-environment jsdom

import type { BotAvatarSet } from "@rakazo/contracts";
import { DEFAULT_BOT_AVATAR_COLOR } from "@rakazo/ui-web";
import { act, useState } from "react";
import type { Root } from "react-dom/client";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AvatarStudioPopover, BotLookPicker } from "./avatar-studio-popover";

// A Nurlings build offers one icon set and reads a stored logo set as Original; these tests
// exercise the set switcher, so offer both and keep each set as stored.
vi.mock("@rakazo/contracts", async (importOriginal) => {
  const contracts = await importOriginal<typeof import("@rakazo/contracts")>();
  return {
    ...contracts,
    SELECTABLE_BOT_AVATAR_SETS: ["organic", "rakazo"],
    resolveBotAvatarSet: (value?: string | null) =>
      contracts.BotAvatarSetSchema.options.find((set) => set === value) ?? "organic",
  };
});

let container: HTMLDivElement;
let root: Root;
const changed = vi.fn<(value: string, avatarSet?: BotAvatarSet) => void>();

function Harness({
  value: initial,
  avatarSet: initialSet,
}: {
  value: string;
  avatarSet?: BotAvatarSet;
}) {
  const [value, setValue] = useState(initial);
  const [avatarSet, setAvatarSet] = useState(initialSet);
  return (
    <AvatarStudioPopover
      value={value}
      identity="sample-bot"
      avatarSet={avatarSet}
      onChange={(next, nextSet) => {
        changed(next, nextSet);
        setValue(next);
        if (nextSet !== undefined) setAvatarSet(nextSet);
      }}
    />
  );
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  })) as typeof window.matchMedia;
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  changed.mockClear();
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});
function button(name: string) {
  const found = [...document.querySelectorAll<HTMLButtonElement>("button")].find(
    (node) => node.getAttribute("aria-label") === name || node.textContent === name,
  );
  if (!found) throw new Error(`Missing button ${name}`);
  return found;
}
async function click(name: string) {
  await act(async () => button(name).click());
}
async function render(value: string, avatarSet?: BotAvatarSet, key = "initial") {
  await act(async () => root.render(<Harness key={key} value={value} avatarSet={avatarSet} />));
}

describe("selectable bot icon sets", () => {
  it("keeps a legacy appearance on open, saves a Rakazo switch, and restores the saved set on reload", async () => {
    await render("#10B981");
    await click("Customize bot avatar");
    expect(button("Original").getAttribute("aria-selected")).toBe("true");
    expect(document.querySelector(".rakazo-organic-avatar")).not.toBeNull();
    expect(changed).not.toHaveBeenCalled();
    await click("Rakazo");
    expect(changed).toHaveBeenLastCalledWith("#10B981", "rakazo");
    expect(document.querySelector(".rakazo-logo-avatar")).not.toBeNull();
    await render("#10B981", "rakazo", "reload");
    await click("Customize bot avatar");
    expect(button("Rakazo").getAttribute("aria-selected")).toBe("true");
    await click("Original");
    expect(changed).toHaveBeenLastCalledWith("#10B981", "organic");
    expect(document.querySelector(".rakazo-organic-avatar")).not.toBeNull();
  });

  it("offers organic bodies only, and stores the one picked", async () => {
    await render("#8B5CF6");
    await click("Customize bot avatar");
    const labels = [...document.querySelectorAll("button[aria-pressed]")].map((node) =>
      node.getAttribute("aria-label"),
    );
    expect(labels).toEqual(expect.arrayContaining(["Shape 1", "Shape 4", "Shape 5", "Shape 14"]));
    for (const classic of ["hex", "wedge", "squircle", "tablet", "pebble", "cloud", "teardrop"]) {
      expect(labels).not.toContain(classic);
    }
    expect(labels.filter((label) => label?.startsWith("Shape "))).toHaveLength(14);
    await click("Shape 3");
    // A color saved with its earlier, deeper value moves to the current one when the look is edited.
    expect(changed).toHaveBeenLastCalledWith("#A97EFE::shape_10", undefined);
    await click("Shape 14");
    expect(changed).toHaveBeenLastCalledWith("#A97EFE::shape_21", undefined);
  });

  it("shows a retired static shape as the default look", async () => {
    await render("#8B5CF6::shape_3");
    await click("Customize bot avatar");
    expect(
      document.querySelector('[data-testid="avatar-studio-default"]')?.getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("leaves a photo intact until the user explicitly selects another set", async () => {
    const photo = "data:image/png;base64,abc";
    await render(photo);
    expect(document.querySelector(`img[src="${photo}"]`)).not.toBeNull();
    await click("Customize bot avatar");
    expect(changed).not.toHaveBeenCalled();
    expect(document.querySelector(`img[src="${photo}"]`)).not.toBeNull();
    await click("Rakazo");
    expect(changed).toHaveBeenLastCalledWith(DEFAULT_BOT_AVATAR_COLOR, "rakazo");
    expect(document.querySelector(`img[src="${photo}"]`)).toBeNull();
  });

  it("leaves plain defaults unpinned when clicked again and keeps accessories auto-expanded on edit", async () => {
    await render("#FF781C", "graphic");
    await click("Customize bot avatar");
    expect(button("No headwear").getAttribute("aria-pressed")).toBe("true");
    expect(button("No accessory").getAttribute("aria-pressed")).toBe("true");
    const choices = document.querySelectorAll<HTMLButtonElement>(
      'button[aria-pressed="true"]:has(img)',
    );
    expect(choices).toHaveLength(2);
    for (const choice of choices) await act(async () => choice.click());
    expect(changed).not.toHaveBeenCalled();
    const alternative = document.querySelector<HTMLButtonElement>(
      'button[aria-pressed="false"]:has(img)',
    );
    await act(async () => alternative!.click());
    expect(changed).toHaveBeenCalledOnce();
  });

  it("collapses accessories on creation until expanded, with none selected by default", async () => {
    await act(async () =>
      root.render(
        <BotLookPicker
          value="#FF781C"
          identity="new-bot"
          organicIdentities={["preview-1"]}
          avatarSet="matte"
          onChange={(next) => changed(next)}
        />,
      ),
    );
    const toggle = button("Accessories");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    await click("Accessories");
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(button("No headwear").getAttribute("aria-pressed")).toBe("true");
    expect(button("No accessory").getAttribute("aria-pressed")).toBe("true");
  });

  it("keeps accessories when reselecting the bot's own shape", async () => {
    await render("#FF781C::wear_coffee.wizard.pilot", "organic");
    await click("Customize bot avatar");
    await act(async () =>
      document.querySelector<HTMLButtonElement>('[data-testid="avatar-studio-default"]')!.click(),
    );
    expect(changed).not.toHaveBeenCalled();
  });

  it("keeps explicit original shapes and their chosen set while changing colour", async () => {
    await render("#8B5CF6::shape_2", "organic");
    await click("Customize bot avatar");
    expect(changed).not.toHaveBeenCalled();
    await click("Color #00C972");
    expect(changed).toHaveBeenLastCalledWith("#00C972::shape_2", undefined);
    expect(button("Original").getAttribute("aria-selected")).toBe("true");
    await click("Rakazo");
    expect(changed).toHaveBeenLastCalledWith("#00C972", "rakazo");
  });
});
