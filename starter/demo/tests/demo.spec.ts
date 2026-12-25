import { expect, test } from "@playwright/test";
import { checkAccessibility, checkPage } from "./check-page";

test("/statistik works and has no accessibility problems", ({ page }) =>
  checkPage(page, "/statistik", "Statistik · App name"));

test("changes the period", async ({ page }) => {
  await page.goto("/statistik");
  await expect(page.getByText("Mot 30 dagar innan").first()).toBeVisible();
  await page.getByRole("radio", { name: "7 dagar" }).check();
  await expect(page.getByText("Mot 7 dagar innan").first()).toBeVisible();
});

test("answers questions about the orders", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Fråga assistenten" }).click();
  const chat = page.getByRole("dialog", { name: "Assistent" });
  await checkAccessibility(page);

  await chat.getByRole("button", { name: "Vilka ordrar väntar?" }).click();
  await expect(chat.getByText(/5 av 10 ordrar är inte skickade än/).first()).toBeVisible();

  await chat.getByRole("textbox").fill("Hur är det med 1007?");
  // One question at a time: sending is possible when the first answer is finished.
  await expect(chat.getByRole("button", { name: "Skicka" })).toBeEnabled();
  await chat.getByRole("textbox").press("Enter");
  await expect(chat.getByRole("textbox")).toBeFocused();
  await expect(chat.getByText(/Här är ordern:\s+1007: Test & Son/).first()).toBeVisible();
  await checkAccessibility(page);

  await page.keyboard.press("Escape");
  // A click while the drawer slides out does nothing, so wait until it is gone.
  await expect(page.locator("[role=dialog]")).toHaveCount(0);
  await page.getByRole("button", { name: "Fråga assistenten" }).click();
  await expect(chat.getByText("Hur är det med 1007?")).toBeVisible();
});

for (const look of ["Skog", "Sol", "Tidning", "Terminal"]) {
  test(`the look ${look} is remembered and easy to read`, async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Välj utseende" }).click();
    await page.getByRole("menuitemradio", { name: look }).click();
    for (const path of ["/", "/ordrar?order=1007", "/statistik"]) {
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("data-look", look);
      await expect(page.getByRole("heading").first()).toBeVisible();
      await checkAccessibility(page);
    }
  });
}
