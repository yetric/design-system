import { expect, test } from "@playwright/test";
import { checkPage } from "./check-page";

const pages = {
  "/": "App name",
  "/ordrar": "Ordrar · App name",
  "/ordrar?order=1004": "Ordrar · App name",
  "/ordrar/ny": "Ny order · App name",
  "/installningar": "Inställningar · App name",
  "/finns-inte": "Sidan finns inte · App name",
};

for (const [path, title] of Object.entries(pages)) {
  test(`${path} works and has no accessibility problems`, ({ page }) =>
    checkPage(page, path, title));
}

test("finds an order, opens it and goes back", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("main").getByRole("link", { name: "Visa ordrar" }).click();
  await page.getByRole("searchbox", { name: "Sök" }).fill("1007");
  await expect(page.getByRole("status")).toHaveText("1 av 10 ordrar");

  await page.getByRole("link", { name: "1007" }).click();
  const details = page.getByRole("dialog", { name: "Order 1007" });
  await expect(details).toContainText("Test & Son");
  await expect(page).toHaveURL(/\?order=1007$/);

  await page.keyboard.press("Escape");
  await expect(details).toBeHidden();
  await expect(page.getByRole("link", { name: "1007" })).toBeFocused();
  await expect(page.getByRole("status")).toHaveText("1 av 10 ordrar");
});

test("creates an order, changes its status and removes it", async ({ page }) => {
  await page.goto("/ordrar/ny");
  await page.getByRole("button", { name: "Skapa order" }).click();
  await expect(page.getByText("Välj en kund")).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Kund" })).toBeFocused();

  await page.getByRole("combobox", { name: "Kund" }).fill("prov");
  await page.getByRole("option", { name: "Provbutiken" }).click();
  await page.getByRole("spinbutton", { name: "Summa i kronor" }).fill("1500");
  await page.getByRole("button", { name: "Skapa order" }).click();
  await expect(page.getByText("Order 1011 är skapad")).toBeVisible();

  await page.getByRole("link", { name: "1011" }).click();
  const details = page.getByRole("dialog", { name: "Order 1011" });
  await details.getByRole("combobox", { name: "Status" }).click();
  await page.getByRole("option", { name: "Skickad" }).click();
  await expect(details.getByText("Skickades")).toBeVisible();

  await details.getByRole("button", { name: "Ta bort ordern" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Ta bort" }).click();
  await expect(page.getByRole("status").first()).toHaveText("10 av 10 ordrar");
});

test("goes to a page from the search", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").fill("inst");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/installningar$/);
});

test("starts new pages at the top and keeps the place when going back", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 320 });
  await page.goto("/ordrar");
  const scrolled = () => page.evaluate(() => Math.round(window.scrollY));
  await page.getByRole("link", { name: "1001" }).scrollIntoViewIfNeeded();
  // The click can scroll too, so note the place when it happens.
  const place = page.evaluate(
    () =>
      new Promise<number>((resolve) =>
        addEventListener("click", () => resolve(Math.round(window.scrollY)), { capture: true })
      )
  );

  await page.getByRole("link", { name: "Översikt" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Översikt");
  expect(await place).toBeGreaterThan(0);
  expect(await scrolled()).toBe(0);
  await page.goBack();
  await expect.poll(scrolled).toBe(await place);
});

test("shows a page when something fails, and the menu still works", async ({ page }) => {
  await page.route("**/assets/Orders-*.js", (route) => route.abort());
  await page.goto("/ordrar");
  await expect(page.getByText("Sidan kunde inte visas.")).toBeVisible();
  await page.getByRole("link", { name: "Översikt" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Översikt");
});

test("remembers dark mode", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.getByRole("button", { name: "Växla mellan ljust och mörkt läge" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveClass("dark");
});

test("keeps the focus on something useful", async ({ page }) => {
  const heading = (name: string) => page.getByRole("heading", { level: 1, name });
  await page.goto("/");
  await page.getByRole("main").getByRole("link", { name: "Visa ordrar" }).press("Enter");
  await expect(heading("Ordrar")).toBeVisible();
  await expect(page.getByRole("main")).toBeFocused();
  await expect(page.locator("body > [aria-live]")).toHaveText("Ordrar · App name");

  await page.getByRole("link", { name: "1007" }).press("Enter");
  await page.getByRole("button", { name: "Ta bort ordern" }).press("Enter");
  await page.getByRole("button", { name: "Ta bort", exact: true }).press("Enter");
  await expect(page.getByRole("link", { name: "1007" })).toHaveCount(0);
  await expect(page.getByRole("main")).toBeFocused();

  await page.getByRole("searchbox", { name: "Sök" }).fill("finns inte");
  await page.getByRole("button", { name: "Rensa filter" }).press("Enter");
  await expect(page.getByRole("searchbox", { name: "Sök" })).toBeFocused();
});

test("says how many orders match, also when the filters cover the page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/ordrar");
  await page.getByRole("button", { name: "Filter" }).click();
  const filters = page.getByRole("dialog", { name: "Filter" });
  await expect(filters.getByRole("status")).toHaveText("10 av 10 ordrar");
  await filters.getByRole("radio", { name: "Skickad" }).check();
  await expect(filters.getByRole("status")).not.toHaveText("10 av 10 ordrar");
});
