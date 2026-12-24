import { expect, test } from "@playwright/test";
import {
  captureScreenshot,
  completeOnboarding,
  openBotPanel,
  openUserSettings,
  signup,
} from "./helpers/helpers";

test("a Board card shows its ticket's newest image and a raised priority", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await signup(page, `board-cards-${Date.now()}@rakazo.test`, "password12", "Board Sample");
  await completeOnboarding(page);
  await openBotPanel(page);
  await page.getByTestId("user-menu-trigger").click();
  await page.locator('button[aria-label="Settings"]').click();
  const settings = await openUserSettings(page, "labs");
  await settings.getByTestId("lab-board-toggle").click();
  await expect(settings.getByTestId("lab-board-toggle")).toBeChecked();
  // Any picture will do as the ticket's file.
  const picture = await page.screenshot();

  await page.goto("/app/board");
  const todo = page.getByTestId("board-column-todo");
  const field = todo.getByTestId("column-add");
  for (const title of ["Compare three suppliers", "Plan the June launch"]) {
    await field.fill(title);
    await field.press("Enter");
    await expect(field).toHaveValue("");
    await expect(todo.getByRole("button", { name: title })).toBeVisible();
  }

  const card = page.getByRole("article").filter({ hasText: "Compare three suppliers" });
  await card.getByTestId("card-open").click();
  const ticket = page.getByRole("dialog", { name: "Compare three suppliers" });
  await ticket.getByTestId("ticket-priority").click();
  await page.getByRole("menuitemradio", { name: "High", exact: true }).click();
  await expect(ticket.getByTestId("ticket-priority")).toContainText("High");
  await ticket
    .getByTestId("reply-file-input")
    .setInputFiles({ name: "suppliers.png", mimeType: "image/png", buffer: picture });
  await ticket.getByLabel("Reply").press("Enter");
  await expect(ticket.getByTestId("ticket-image").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(ticket).toBeHidden();

  await expect(card.getByTestId("card-cover").locator("img")).toBeVisible();
  await expect(card.getByTestId("card-priority")).toHaveText("High");
  await card.hover();
  await card.getByTestId("card-move").click();
  await page.getByRole("menuitemradio", { name: "In review", exact: true }).click();
  await expect(page.getByTestId("board-column-review")).toContainText("Compare three suppliers");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await captureScreenshot(page, testInfo, "board-cards");
});
