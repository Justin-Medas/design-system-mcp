import { expect, test } from "@playwright/test";

const BASE = "http://localhost:4173";
const TABS = ["Accounts", "Trade", "Transactions", "Dashboard"];

test("FR-048-1 shell on every route except login", async ({ page }) => {
  for (const route of ["accounts", "trade", "transactions", "dashboard"]) {
    await page.goto(`${BASE}/#/${route}`);
    await expect(page.getByTestId("screen-ready")).toBeVisible();
    await expect(page.getByRole("banner")).toContainText("Example Bank");
    for (const tab of TABS) {
      await expect(page.getByRole("tab", { name: tab })).toBeVisible();
    }
    await expect(page.getByRole("tab", { name: route, exact: false })).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("main")).toHaveCount(1);
  }

  await page.goto(`${BASE}/#/accounts`);
  await expect(page.getByRole("tab", { name: "Accounts" })).toHaveAttribute("href", "#/accounts");
  await expect(page.getByRole("tab", { name: "Trade" })).toHaveAttribute("href", "#/trade");
  await expect(page.getByRole("tab", { name: "Transactions" })).toHaveAttribute("href", "#/transactions");
  await expect(page.getByRole("tab", { name: "Dashboard" })).toHaveAttribute("href", "#/dashboard");

  await page.goto(`${BASE}/#/login`);
  await expect(page.getByTestId("screen-ready")).toContainText("Sign in");
  await expect(page.getByRole("banner")).toHaveCount(0);
  await expect(page.getByRole("tab")).toHaveCount(0);
  await expect(page.getByRole("main")).toHaveCount(0);
});
