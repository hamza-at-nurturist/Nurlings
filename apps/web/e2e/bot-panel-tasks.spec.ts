import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import {
  captureScreenshot,
  completeOnboarding,
  openBotPanel,
  openUserSettings,
  signup,
} from "./helpers/helpers";

async function setStatus(page: Page, name: string) {
  await page.getByTestId("ticket-status").click();
  await page.getByRole("menuitemradio", { name, exact: true }).click();
  await expect(page.getByTestId("ticket-status")).toContainText(name);
  await expect(page.getByRole("menu")).toHaveCount(0);
}

test("a Nurling's panel lists its Board tickets and opens them beside the chat", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await signup(page, `panel-tasks-${Date.now()}@rakazo.test`, "password12", "Panel Sample");
  await completeOnboarding(page);
  await openBotPanel(page);
  const section = page.getByTestId("panel-tasks");
  await expect(page.getByTestId("bot-settings")).toBeVisible();
  // The board is a per-account Lab.
  await expect(section).toHaveCount(0);
  await page.getByTestId("user-menu-trigger").click();
  await page.locator('button[aria-label="Settings"]').click();
  const settings = await openUserSettings(page, "labs");
  await settings.getByTestId("lab-board-toggle").click();
  await expect(settings.getByTestId("lab-board-toggle")).toBeChecked();
  await settings.getByRole("button", { name: "Close user settings" }).click();
  await expect(settings).toBeHidden();

  const field = section.getByTestId("panel-task-add");
  const titles = [
    "Draft the welcome email",
    "Compare three hosting plans",
    "Tidy the price list",
    "Plan the June launch",
  ];
  for (const title of titles) {
    await field.fill(title);
    await field.press("Enter");
    await expect(field).toHaveValue("");
  }

  // The list inside the panel holds every group; statuses are the Board's own.
  await section.getByRole("button", { name: "Tasks", exact: true }).click();
  const layer = page.getByTestId("panel-layer");
  const list = layer.getByTestId("panel-task-list");
  const view = layer.getByTestId("panel-task-view");
  const statuses = ["In review", "In progress", "Done"];
  for (const [index, status] of statuses.entries()) {
    await list.getByRole("button", { name: titles[index]!, exact: true }).click();
    await expect(view).toBeVisible();
    await setStatus(page, status);
    await layer.getByRole("button", { name: "Back", exact: true }).click();
    await expect(list).toBeVisible();
  }
  await expect(layer.getByTestId("panel-tasks-needsYou")).toContainText(titles[0]!);
  await expect(layer.getByTestId("panel-tasks-working")).toContainText(titles[1]!);
  await expect(layer.getByTestId("panel-tasks-resolved")).not.toContainText(titles[2]!);
  await layer.getByTestId("panel-tasks-resolved").getByRole("button", { name: "Resolved" }).click();
  await expect(layer.getByTestId("panel-tasks-resolved")).toContainText(titles[2]!);
  await captureScreenshot(page, testInfo, "panel-task-list");

  await list.getByRole("button", { name: titles[0]!, exact: true }).click();
  await expect(page.getByTestId("transcript")).toBeVisible();
  const reply = layer.getByLabel("Reply");
  await reply.fill("Make it shorter.");
  await reply.press("Enter");
  await expect(layer.getByTestId("ticket-activity")).toContainText("Make it shorter.");
  // A reply sends a ticket in review back to work.
  await expect(layer.getByTestId("ticket-status")).toContainText("In progress");
  await setStatus(page, "In review");
  await captureScreenshot(page, testInfo, "panel-task-open");
  // A task linked in chat shows where it stands now.
  const linked = page.getByTestId("transcript").getByRole("link", { name: titles[0]! });
  await layer.getByRole("button", { name: "Back", exact: true }).click();
  const row = layer.getByRole("listitem").filter({ hasText: titles[0]! });
  const ticketId = (await row.getAttribute("data-testid"))!.replace("panel-task-", "");
  const composer = page.getByRole("combobox", { name: /^Message/ });
  await composer.fill(`Is [${titles[0]}](/app/board?ticket=${ticketId}) ready?`);
  await composer.press("Enter");
  await expect(linked.last().getByRole("img", { name: "In review" })).toBeVisible();
  await captureScreenshot(page, testInfo, "panel-task-chat-link");
  await linked.last().click();
  await expect(view).toBeVisible();
  await layer.getByTestId("panel-task-approve").click();
  await expect(layer.getByTestId("ticket-status")).toContainText("Done");
  await expect(linked.last().getByRole("img", { name: "Done" })).toBeVisible();

  await layer.getByRole("button", { name: "Open full ticket" }).click();
  const full = page.getByRole("dialog", { name: titles[0]! });
  await expect(full).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(full).toBeHidden();
  await expect(view).toBeVisible();

  await layer.getByRole("button", { name: "Back", exact: true }).click();
  await list.press("Escape");
  await expect(layer).toHaveCount(0);
  await expect(section).toBeVisible();
  await captureScreenshot(page, testInfo, "panel-tasks-section");

  // A busy Nurling keeps the next task's run waiting, so its icon stays on "working".
  await composer.fill("keep working");
  await composer.press("Enter");
  await expect(page.getByTestId("transcript")).toContainText("still working");
  await field.fill("Research suppliers");
  await field.press("Enter");
  await section.getByRole("button", { name: "Tasks", exact: true }).click();
  const busy = list.getByRole("listitem").filter({ hasText: "Research suppliers" });
  await expect(busy.locator('[data-ticket-icon="working"]')).toBeVisible();
  await captureScreenshot(page, testInfo, "panel-task-working");
});
