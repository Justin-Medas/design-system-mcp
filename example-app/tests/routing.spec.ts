import { expect, test } from "@playwright/test";

const BASE = "http://localhost:4173";

test("FR-047-1 hash routes and fallback to dashboard", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  const screen = page.getByTestId("screen-ready");

  await page.goto(`${BASE}/#/login`);
  await expect(screen).toContainText("Sign in");
  await page.goto(`${BASE}/#/accounts`);
  await expect(screen).toContainText("Accounts");
  await page.goto(`${BASE}/#/trade`);
  await expect(screen).toContainText("Trade");
  await page.goto(`${BASE}/#/transactions`);
  await expect(screen).toContainText("Transactions");
  await page.goto(`${BASE}/#/dashboard`);
  await expect(screen).toContainText("Dashboard");

  await page.goto(`${BASE}/`);
  await expect(screen).toContainText("Dashboard");
  await page.goto(`${BASE}/#/no-such-route`);
  await expect(screen).toContainText("Dashboard");

  await page.evaluate(() => {
    window.location.hash = "#/trade";
  });
  await expect(screen).toContainText("Trade");

  expect(errors).toEqual([]);
});

test("FR-047-2 dark theme from the query string", async ({ page }) => {
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

  await page.goto(`${BASE}/?theme=dark#/dashboard`);
  await expect(page.getByTestId("screen-ready")).toContainText("Dashboard");
  expect(await background()).toBe("rgb(18, 18, 18)");

  await page.goto(`${BASE}/#/dashboard`);
  await expect(page.getByTestId("screen-ready")).toContainText("Dashboard");
  expect(await background()).toBe("rgb(255, 255, 255)");
});
