import { expect, test, type Page } from "@playwright/test";

const BASE = "http://localhost:4173";

// Routes that render screen-ready with mock data (specs/10 §2, §5).
const ROUTES = ["login", "accounts", "trade", "transactions", "dashboard"] as const;

// The six screenshots of specs/10 §5.
const SCREENSHOTS = [
  { name: "login", path: "/#/login" },
  { name: "accounts", path: "/#/accounts" },
  { name: "trade", path: "/#/trade" },
  { name: "transactions", path: "/#/transactions" },
  { name: "dashboard", path: "/#/dashboard" },
  { name: "dashboard-dark", path: "/?theme=dark#/dashboard" },
] as const;

// Collects console errors and uncaught page errors for the whole test (specs/10 §5).
function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

for (const route of ROUTES) {
  test(`AC-APP-2 ${route} renders screen-ready with mock data and no console errors`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto(`${BASE}/#/${route}`);
    await expect(page.getByTestId("screen-ready")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(errors).toEqual([]);
  });
}

for (const shot of SCREENSHOTS) {
  test(`AC-APP-3 ${shot.name} matches its baseline`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto(`${BASE}${shot.path}`);
    await expect(page.getByTestId("screen-ready")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`${shot.name}.png`);
    expect(errors).toEqual([]);
  });
}
