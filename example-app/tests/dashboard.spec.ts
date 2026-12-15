import { expect, test } from "@playwright/test";

const BASE = "http://localhost:4173";

test("FR-054-1 summary cards with signed values", async ({ page }) => {
  await page.goto(`${BASE}/#/dashboard`);
  await expect(page.getByTestId("screen-ready")).toBeVisible();

  const totalValue = page.getByRole("article", { name: "Total value" });
  const dayChange = page.getByRole("article", { name: "Day change" });
  const totalGain = page.getByRole("article", { name: "Total gain" });

  await expect(totalValue.getByText("$18,921.50", { exact: true })).toBeVisible();
  await expect(dayChange.getByText("+$215.40", { exact: true })).toBeVisible();
  await expect(totalGain.getByText("+$2,921.50", { exact: true })).toBeVisible();

  // Gains show an arrow icon that is hidden from assistive technology.
  await expect(dayChange.locator("svg")).toHaveAttribute("aria-hidden", "true");
  await expect(totalGain.locator("svg")).toHaveAttribute("aria-hidden", "true");
  await expect(totalValue.locator("svg")).toHaveCount(0);
});

test("FR-054-2 holdings table", async ({ page }) => {
  await page.goto(`${BASE}/#/dashboard`);
  await expect(page.getByTestId("screen-ready")).toBeVisible();

  const table = page.getByRole("table");
  await expect(table.getByRole("columnheader")).toHaveText(["Symbol", "Name", "Shares", "Price", "Value", "Day change"]);

  const rows = table.locator("tbody").getByRole("row");
  await expect(rows).toHaveCount(6);
  const cells = await rows.evaluateAll((elements) =>
    elements.map((row) => Array.from(row.querySelectorAll("td"), (cell) => cell.textContent ?? "")),
  );
  expect(cells).toEqual([
    ["ACME", "Acme Corp", "40", "$152.30", "$6,092.00", "+$84.40"],
    ["GLBX", "Globex Bond Fund", "25", "$88.10", "$2,202.50", "-$10.00"],
    ["INIT", "Initech Systems", "60", "$41.75", "$2,505.00", "+$33.00"],
    ["NOVA", "Nova Realty Trust", "120", "$19.40", "$2,328.00", "-$18.00"],
    ["PEAK", "Peak Outdoors", "15", "$210.00", "$3,150.00", "+$78.00"],
    ["ZENX", "Zenith Foods", "80", "$33.05", "$2,644.00", "+$48.00"],
  ]);
});

test("FR-054-3 labeled allocation bars", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto(`${BASE}/#/dashboard`);
  await expect(page.getByTestId("screen-ready")).toBeVisible();

  const bars = page.getByRole("progressbar");
  await expect(bars).toHaveCount(3);
  await expect(page.getByRole("progressbar", { name: "Stocks" })).toHaveAttribute("aria-valuetext", "Stocks 76%");
  await expect(page.getByRole("progressbar", { name: "Bonds" })).toHaveAttribute("aria-valuetext", "Bonds 12%");
  await expect(page.getByRole("progressbar", { name: "Real estate" })).toHaveAttribute(
    "aria-valuetext",
    "Real estate 12%",
  );
  await expect(page.getByText("76%", { exact: true })).toBeVisible();
  await expect(page.getByText("12%", { exact: true })).toHaveCount(2);

  expect(errors).toEqual([]);
});
