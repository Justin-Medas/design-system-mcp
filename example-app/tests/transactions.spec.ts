import { expect, test, type Page } from "@playwright/test";

const BASE = "http://localhost:4173";

function transactionRequests(page: Page): URL[] {
  const urls: URL[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/transactions"))
      urls.push(new URL(request.url()));
  });
  return urls;
}

const SEARCH_DEBOUNCE_MS = 300;

function params(url: URL): Record<string, string> {
  return Object.fromEntries(url.searchParams);
}

test("FR-053-1 filters, table, sort and pagination", async ({ page }) => {
  await page.goto(`${BASE}/#/transactions`);
  await expect(page.getByTestId("screen-ready")).toBeVisible();

  const searchField = page.getByRole("textbox", {
    name: "Search transactions",
    exact: true,
  });
  await expect(searchField).toBeVisible();
  await expect(
    page
      .locator(".MuiInputAdornment-root")
      .locator('svg path[d^="M15.5 14h-.79"]'), // MUI Search icon path; v9 icons carry no test id
  ).toHaveCount(1);
  await expect(page.getByLabel("From", { exact: true })).toHaveAttribute(
    "type",
    "date",
  );
  await expect(page.getByLabel("To", { exact: true })).toHaveAttribute(
    "type",
    "date",
  );

  const table = page.getByRole("table", { name: "Transactions", exact: true });
  await expect(table).toBeVisible();
  const headers = table.getByRole("columnheader");
  await expect(headers).toHaveText([
    "Date",
    "Description",
    "Category",
    "Amount",
  ]);
  await expect(headers.nth(0)).toHaveAttribute("aria-sort", "descending");

  // Ten rows per page, newest first. The newest transaction is Book Corner on Nov 30, 2026.
  const rows = table.getByRole("row").filter({ has: page.getByRole("cell") });
  await expect(rows).toHaveCount(10);
  const newest = rows.first().getByRole("cell");
  await expect(newest.nth(0)).toHaveText("Nov 30, 2026");
  await expect(newest.nth(1)).toHaveText("Book Corner");
  await expect(newest.nth(2)).toHaveText("Shopping");
  await expect(newest.nth(3)).toHaveText("-$45.00");
  await expect(newest.nth(3)).toHaveCSS("text-align", "right");
  await expect(page.getByText("1–10 of 40", { exact: true })).toBeVisible();

  // Sorting by date reverses the order: the oldest, Coffee House on Oct 1, 2026, comes first.
  await table.getByRole("button", { name: /Date/ }).click();
  await expect(headers.nth(0)).toHaveAttribute("aria-sort", "ascending");
  const oldest = rows.first().getByRole("cell");
  await expect(oldest.nth(0)).toHaveText("Oct 1, 2026");
  await expect(oldest.nth(1)).toHaveText("Coffee House");
  await expect(oldest.nth(2)).toHaveText("Dining");
  await expect(oldest.nth(3)).toHaveText("-$5.00");

  // Paging to page 2 shows the next ten rows.
  await page.getByRole("button", { name: "Go to next page" }).click();
  await expect(page.getByText("11–20 of 40", { exact: true })).toBeVisible();
  await expect(rows).toHaveCount(10);
});

test("FR-053-2 debounced search and filter requests", async ({ page }) => {
  const requests = transactionRequests(page);
  await page.clock.install({ time: new Date("2026-12-15T12:00:00Z") });
  await page.goto(`${BASE}/#/transactions`);
  await expect(page.getByText("1–10 of 40", { exact: true })).toBeVisible();
  await page.clock.pauseAt(new Date("2026-12-15T12:01:00Z"));
  expect(requests.map(params)).toEqual([
    { sort: "date-desc", page: "1", pageSize: "10" },
  ]);
  const table = page.getByRole("table", { name: "Transactions", exact: true });

  // Sort and page each send a request with their parameters (page 2 has ten more rows).
  await table.getByRole("button", { name: /Date/ }).click();
  await expect.poll(() => requests.length).toBe(2);
  expect(params(requests[1] as URL)).toEqual({
    sort: "date-asc",
    page: "1",
    pageSize: "10",
  });
  await page.getByRole("button", { name: "Go to next page" }).click();
  await expect.poll(() => requests.length).toBe(3);
  expect(params(requests[2] as URL)).toEqual({
    sort: "date-asc",
    page: "2",
    pageSize: "10",
  });

  // Typing sends nothing until 300 ms after the last keystroke, then one request, on page 1.
  const search = page.getByRole("textbox", {
    name: "Search transactions",
    exact: true,
  });
  await search.pressSequentially("coffee", { delay: 20 });
  await page.clock.runFor(SEARCH_DEBOUNCE_MS - 1);
  expect(requests).toHaveLength(3);
  await page.clock.runFor(1);
  await expect.poll(() => requests.length).toBe(4);
  expect(params(requests[3] as URL)).toEqual({
    sort: "date-asc",
    page: "1",
    pageSize: "10",
    q: "coffee",
  });

  await page.getByLabel("From", { exact: true }).fill("2026-10-15");
  await expect.poll(() => requests.length).toBe(5);
  expect(params(requests[4] as URL)).toEqual({
    sort: "date-asc",
    page: "1",
    pageSize: "10",
    q: "coffee",
    from: "2026-10-15",
  });

  await page.getByLabel("To", { exact: true }).fill("2026-11-30");
  await expect.poll(() => requests.length).toBe(6);
  expect(params(requests[5] as URL)).toEqual({
    sort: "date-asc",
    page: "1",
    pageSize: "10",
    q: "coffee",
    from: "2026-10-15",
    to: "2026-11-30",
  });
  await page.waitForTimeout(400);
  expect(requests).toHaveLength(6);
});

test("FR-053-3 empty state and live result count", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto(`${BASE}/#/transactions`);
  await expect(page.getByText("1–10 of 40", { exact: true })).toBeVisible();

  const live = page.locator('[aria-live="polite"]');
  await expect(live).toHaveText("40 transactions");

  // A single match reads in the singular.
  await page.getByLabel("From", { exact: true }).fill("2026-11-30");
  await page.getByLabel("To", { exact: true }).fill("2026-11-30");
  await expect(live).toHaveText("1 transaction");
  await expect(
    page
      .getByRole("table", { name: "Transactions", exact: true })
      .getByRole("row")
      .filter({ has: page.getByRole("cell") }),
  ).toHaveCount(1);

  // No match shows one row spanning all four columns.
  await page
    .getByRole("textbox", { name: "Search transactions", exact: true })
    .fill("zzz");
  await expect(live).toHaveText("0 transactions");
  const emptyRow = page.getByRole("cell", {
    name: "No transactions match your filters.",
    exact: true,
  });
  await expect(emptyRow).toBeVisible();
  await expect(emptyRow).toHaveAttribute("colspan", "4");
  await expect(
    page
      .getByRole("table", { name: "Transactions", exact: true })
      .getByRole("row")
      .filter({ has: page.getByRole("cell") }),
  ).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("FR-053-4 category chips", async ({ page }) => {
  await page.goto(`${BASE}/#/transactions`);
  await expect(page.getByText("1–10 of 40", { exact: true })).toBeVisible();

  // Electric Co is the Utilities merchant; the Category column shows it in a Chip.
  await page
    .getByRole("textbox", { name: "Search transactions", exact: true })
    .fill("Electric Co");
  const chips = page
    .getByRole("table", { name: "Transactions", exact: true })
    .locator("td .MuiChip-root");
  await expect(chips).toHaveCount(5);
  await expect(chips).toHaveText([
    "Utilities",
    "Utilities",
    "Utilities",
    "Utilities",
    "Utilities",
  ]);
});
