import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

/** Checks the page that is open for accessibility problems. */
export async function checkAccessibility(page: Page) {
  // Colors cannot be checked while something is still sliding or fading in.
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => {})))
  );
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
}

/** Opens an address, and checks its title, accessibility and that nothing was logged as an error. */
export async function checkPage(page: Page, path: string, title: string) {
  const errors: string[] = [];
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto(path);
  await expect(page.getByRole("heading").first()).toBeVisible();
  await expect(page).toHaveTitle(title);
  await checkAccessibility(page);
  expect(errors).toEqual([]);
}
