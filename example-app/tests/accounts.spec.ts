import { expect, test } from "@playwright/test";

const BASE = "http://localhost:4173";

test("FR-051-1 account cards and balances", async ({ page }) => {
  await page.goto(`${BASE}/#/accounts`);
  await expect(page.getByTestId("screen-ready")).toBeVisible();

  const headings = page.getByRole("heading", { level: 1 });
  await expect(headings).toHaveCount(1);
  await expect(headings).toHaveText("Accounts");

  await expect(page.getByText("Total balance: $17,058.55", { exact: true })).toBeVisible();

  const checking = page.getByRole("article", { name: "Everyday Checking" });
  const savings = page.getByRole("article", { name: "High-Yield Savings" });
  await expect(page.getByRole("heading", { level: 2, name: "Everyday Checking" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "High-Yield Savings" })).toBeVisible();

  await expect(page.getByRole("img", { name: "Account ending in 1234" })).toHaveText("•••• 1234");
  await expect(page.getByRole("img", { name: "Account ending in 5678" })).toHaveText("•••• 5678");

  await expect(page.getByRole("article")).toHaveCount(2);

  // Current balance comes first (h4), then the available balance line (secondary text).
  await expect(checking.getByText("$4,218.55", { exact: true })).toBeVisible();
  await expect(checking.getByText("Available balance: $4,018.55", { exact: true })).toBeVisible();
  await expect(checking).toHaveText(/\$4,218\.55.*Available balance: \$4,018\.55/s);

  await expect(savings.getByText("$12,840.00", { exact: true })).toBeVisible();
  await expect(savings.getByText("Available balance: $12,840.00", { exact: true })).toBeVisible();
  await expect(savings).toHaveText(/\$12,840\.00.*Available balance: \$12,840\.00/s);
});

test("FR-051-2 action button names and navigation", async ({ page }) => {
  await page.goto(`${BASE}/#/accounts`);
  await expect(page.getByTestId("screen-ready")).toBeVisible();

  await expect(page.getByRole("button", { name: "View details for Everyday Checking" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Transfer from Everyday Checking" })).toBeVisible();
  await expect(page.getByRole("button", { name: "View details for High-Yield Savings" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Transfer from High-Yield Savings" })).toBeVisible();

  await page.getByRole("button", { name: "View details for Everyday Checking" }).click();
  await expect(page).toHaveURL(`${BASE}/#/transactions`);
  await expect(page.getByTestId("screen-ready")).toContainText("Transactions");
});

test("FR-051-3 two per row from md, stacked below", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${BASE}/#/accounts`);
  await expect(page.getByTestId("screen-ready")).toBeVisible();
  const wide1 = await page.getByRole("article", { name: "Everyday Checking" }).boundingBox();
  const wide2 = await page.getByRole("article", { name: "High-Yield Savings" }).boundingBox();
  expect(wide1?.y).toBe(wide2?.y);
  expect(wide2?.x).toBeGreaterThan(wide1?.x ?? Number.POSITIVE_INFINITY);

  await page.setViewportSize({ width: 600, height: 800 });
  const narrow1 = await page.getByRole("article", { name: "Everyday Checking" }).boundingBox();
  const narrow2 = await page.getByRole("article", { name: "High-Yield Savings" }).boundingBox();
  expect(narrow2?.x).toBe(narrow1?.x);
  expect(narrow2?.y).toBeGreaterThanOrEqual((narrow1?.y ?? 0) + (narrow1?.height ?? 0));

  expect(errors).toEqual([]);
});
